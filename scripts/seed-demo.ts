// npm run seed            creates (or recreates) the demo accounts and prints a new password
// npm run seed -- --remove   deletes them. Do this before real users arrive.
import { randomBytes } from "node:crypto";
import { collections } from "../lib/server/db.ts";
import { examList, getAttempt, questionsOf, startAttempt, submitAttempt } from "../lib/server/exams.ts";
import { firebaseAuth, firebaseReady } from "../lib/server/firebase-admin.ts";
import { forgetSeeded, saveSeeded } from "../lib/server/seeded.ts";
import { upsertUser } from "../lib/server/users.ts";
import { emptyProgress } from "../lib/services/progress.ts";

const DOMAIN = "@demo.porashona.test";
if (!firebaseReady()) { console.log("Fill in the Firebase and MongoDB settings in .env (or .env.local) first."); process.exit(1); }
const db = await collections(), auth = firebaseAuth();
// the last three were created by earlier versions and are only removed
const KEYS = ["admin", "student", "new", "free", "pro", "teacher"];
for (const key of KEYS) {
  const found = await auth.getUserByEmail(key + DOMAIN).catch((e) => { if (e.code === "auth/user-not-found") return null; throw e; });
  if (!found) continue;
  const userId = found.uid;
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
await add("new", "New Student");
const student = await add("student", "Demo Student");
await progress(student, ["python/introduction", "python/loops", "dsa/searching"]);
await passExam(student, "operating-systems");

console.table([["student", "Progress and one certificate"], ["new", "Fresh account"], ["admin", "Admin panel"]]
  .map(([key, shows]) => ({ email: key + DOMAIN, password, shows })));
saveSeeded(password);
console.log("Run `npm run dev` and open /login: the demo accounts are listed there.\nRemove them with: npm run seed -- --remove");
process.exit(0);
