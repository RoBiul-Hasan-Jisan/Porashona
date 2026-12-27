import { randomBytes, randomUUID } from "node:crypto";
import { planById } from "../plans.ts";
import { collections, type TeamDoc } from "./db.ts";
import type { User } from "./users.ts";

export type Team = TeamDoc;
const DAY = 86_400_000;

/** The centre the user runs, or else the one they joined. */
export async function teamOf(user: User): Promise<Team | null> {
  const { teams } = await collections();
  return (await teams.findOne({ ownerId: user._id })) ?? teams.findOne({ members: user._id });
}
/** When paid access ends, from the user's own plan or their coaching centre's. 0 = never paid. */
export const accessUntil = (user: User, team: Team | null) => Math.max(user.proUntil, team?.expires ?? 0);
export const hasPro = async (user: User | null | undefined) =>
  !!user && (user.role === "admin" || accessUntil(user, await teamOf(user)) > Date.now());

/** Mock payments hand out paid access for free, so a production server must opt in explicitly. */
export const mockPaymentsOn = () => process.env.NODE_ENV !== "production" || process.env.MOCK_PAYMENTS === "1";

/** Records a payment and extends access. Call this only after the money is confirmed. */
export async function activate(userId: string, planId: string, method: string) {
  const plan = planById(planId);
  if (!plan) throw new Error("Unknown plan.");
  const { users, teams, payments } = await collections();
  // compare-and-set: a second payment arriving at the same moment retries instead of overwriting the first
  for (let tries = 0; ; tries++) {
    if (tries > 4) throw new Error("Could not update the plan. Try again.");
    const user = await users.findOne({ _id: userId });
    if (!user) throw new Error("Unknown user.");
    if (!plan.seats) {
      const r = await users.updateOne({ _id: userId, proUntil: user.proUntil }, { $set: { proUntil: Math.max(user.proUntil, Date.now()) + plan.days * DAY } });
      if (r.matchedCount) break;
      continue;
    }
    const own = await teams.findOne({ ownerId: userId });
    const expires = Math.max(own?.expires ?? 0, Date.now()) + plan.days * DAY;
    if (!own) { await teams.insertOne({ _id: randomUUID(), ownerId: userId, code: randomBytes(4).toString("hex").toUpperCase(), seats: plan.seats, members: [], expires }); break; }
    if ((await teams.updateOne({ _id: own._id, expires: own.expires }, { $set: { expires, seats: plan.seats } })).matchedCount) break;
  }
  await payments.insertOne({ _id: randomUUID(), userId, plan: plan.id, amount: plan.price, method, created: Date.now() });
}

export async function joinTeam(user: User, code: string) {
  const { teams } = await collections();
  const team = await teams.findOne({ code: code.trim().toUpperCase() });
  if (!team || team.expires < Date.now()) throw new Error("That join code is not valid.");
  if (await teams.findOne({ ownerId: user._id })) throw new Error("You run your own coaching centre, so you cannot join another.");
  if (team.members.includes(user._id)) return;
  // one atomic update: it only matches while the last seat is still empty
  const r = await teams.updateOne({ _id: team._id, [`members.${team.seats - 1}`]: { $exists: false } }, { $addToSet: { members: user._id } });
  if (!r.matchedCount) throw new Error("All seats in this centre are taken.");
  await teams.updateMany({ _id: { $ne: team._id }, members: user._id }, { $pull: { members: user._id } });
}

export async function removeMember(ownerId: string, memberId: string) {
  const { teams } = await collections();
  await teams.updateOne({ ownerId }, { $pull: { members: memberId } });
}

export async function members(team: Team) {
  const { users, attempts } = await collections();
  const ids = { $in: team.members };
  const [people, done] = await Promise.all([users.find({ _id: ids }).sort({ name: 1 }).toArray(), attempts.find({ userId: ids }).toArray()]);
  return people.map((u) => {
    const mine = done.filter((a) => a.userId === u._id && a.finished);
    return {
      id: u._id, name: u.name, email: u.email, progress: u.progress ?? null,
      passed: new Set(mine.filter((a) => a.passed).map((a) => a.course)).size,
      best: mine.length ? Math.max(...mine.map((a) => Math.floor((a.score! * 100) / a.questions.length))) : null,
    };
  });
}
