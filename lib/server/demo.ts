/* Local demo mode: ready-made accounts with no Firebase or MongoDB. Data lives in memory and resets on restart.
   Off in production builds. In development it is on when Firebase is not configured, or with `npm run demo`. */
import { collections, useDatabase } from "./db.ts";
import { getAttempt, questionsOf, startAttempt, submitAttempt } from "./exams.ts";
import { firebaseReady } from "./firebase-admin.ts";
import { memoryDb } from "./memory-db.ts";
import { upsertUser } from "./users.ts";
import { emptyProgress } from "../services/progress.ts";

export const demoMode = () => process.env.NODE_ENV !== "production" && (process.env.DEMO_LOGIN === "1" || !firebaseReady());

export const DEMO_ACCOUNTS = [
  { key: "student", name: "Student with progress", shows: "Finished lessons and a certificate" },
  { key: "new", name: "New student", shows: "A fresh account with no progress" },
  { key: "admin", name: "Demo Admin", shows: "Admin panel: users and their progress" },
] as const;

async function seed() {
  useDatabase(memoryDb());
  const add = async (key: string, name: string) => (await upsertUser(`demo-${key}`, `${key}@demo.porashona.test`, name))._id;
  const { users } = await collections();
  const progress = (id: string, done: string[]) => users.updateOne({ _id: id },
    { $set: { progress: JSON.stringify({ ...emptyProgress, completed: Object.fromEntries(done.map((l) => [l, new Date().toISOString().slice(0, 10)])) }) } });
  const pass = async (id: string, course: string) => {
    const attempt = await startAttempt(id, course);
    await submitAttempt(id, attempt, Object.fromEntries(questionsOf((await getAttempt(attempt))!).map((q) => [q.id, q.answer])));
  };

  await users.updateOne({ _id: await add("admin", "Demo Admin") }, { $set: { role: "admin" } });
  await add("new", "New Student");
  const student = await add("student", "Demo Student");
  await progress(student, ["python/introduction", "python/loops", "dsa/searching"]);
  await pass(student, "operating-systems");
}

const cache = globalThis as { porashonaDemo?: Promise<void> };
export const ensureDemo = () => (cache.porashonaDemo ??= seed());
