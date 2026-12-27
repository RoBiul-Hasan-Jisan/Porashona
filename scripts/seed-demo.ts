// npm run seed            creates (or recreates) the demo accounts and prints a new password
// npm run seed -- --remove   deletes them. Do this before real users arrive.
import { randomBytes } from "node:crypto";
import { activate, joinTeam, teamOf } from "../lib/server/billing.ts";
import { collections } from "../lib/server/db.ts";
import { examList, getAttempt, questionsOf, startAttempt, submitAttempt } from "../lib/server/exams.ts";
import { firebaseAuth, firebaseReady } from "../lib/server/firebase-admin.ts";
import { forgetSeeded, saveSeeded } from "../lib/server/seeded.ts";
import { findUser, upsertUser } from "../lib/server/users.ts";
import { emptyProgress } from "../lib/services/progress.ts";

const DOMAIN = "@demo.porashona.test";
if (!firebaseReady()) { console.log("Fill in the Firebase and MongoDB settings in .env.local first."); process.exit(1); }
const db = await collections(), auth = firebaseAuth();
const KEYS = ["admin", "free", "pro", "teacher", "student"];
for (const key of KEYS) {
  const found = await auth.getUserByEmail(key + DOMAIN).catch((e) => { if (e.code === "auth/user-not-found") return null; throw e; });
  if (!found) continue;
  const userId = found.uid;
  await db.teams.deleteMany({ ownerId: userId });
  await db.teams.updateMany({ members: userId }, { $pull: { members: userId } });
  await db.payments.deleteMany({ userId });
  await db.attempts.deleteMany({ userId });
  await db.users.deleteOne({ _id: userId });
  await auth.deleteUser(userId);
}
if (process.argv.includes("--remove")) { forgetSeeded(); console.log("Demo accounts removed."); process.exit(0); }

const password = `demo-${randomBytes(5).toString("hex")}`;
const add = async (key: string, name: string) => {
  const { uid } = await auth.createUser({ email: key + DOMAIN, password, displayName: name });
  await upsertUser(uid, key + DOMAIN, name);
  return uid;
};
const progress = (id: string, lessons: string[]) => db.users.updateOne({ _id: id },
  { $set: { progress: JSON.stringify({ ...emptyProgress, completed: Object.fromEntries(lessons.map((l) => [l, new Date().toISOString().slice(0, 10)])) }) } });
const passExam = async (id: string, course: string) => {
  const attempt = await startAttempt(id, course);
  await submitAttempt(id, attempt, Object.fromEntries(questionsOf((await getAttempt(attempt))!).map((q) => [q.id, q.answer])));
};

await db.users.updateOne({ _id: await add("admin", "Demo Admin") }, { $set: { role: "admin" } });
await add("free", "Free Student");
const pro = await add("pro", "Pro Student");
await activate(pro, "yearly", "mock");
await progress(pro, ["python/introduction", "python/loops", "dsa/searching"]);
await passExam(pro, examList()[0].course);
const teacher = await add("teacher", "Demo Teacher");
await activate(teacher, "coaching", "mock");
const code = (await teamOf((await findUser(teacher))!))!.code;
const pupil = await add("student", "Class Student");
await joinTeam((await findUser(pupil))!, code);
await progress(pupil, ["oop/classes", "oop/inheritance"]);
await passExam(pupil, "oop");

console.table([["admin", "Admin panel"], ["free", "Free plan"], ["pro", "Pro yearly, one certificate"], ["teacher", "Coaching centre owner"], ["student", "Student in that centre"]]
  .map(([key, shows]) => ({ email: key + DOMAIN, password, shows })));
saveSeeded(password);
console.log("Run `npm run dev` and open /login: all demo accounts are listed there.");
console.log(`Coaching join code: ${code}\nRemove these with: npm run seed -- --remove`);
process.exit(0);
