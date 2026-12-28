import { test } from "node:test";
import assert from "node:assert/strict";
import { collections, useDatabase } from "../lib/server/db.ts";
import { memoryDb } from "../lib/server/memory-db.ts";

useDatabase(memoryDb());
const u = await import("../lib/server/users.ts");
const e = await import("../lib/server/exams.ts");

const make = async (id: string) => (await u.upsertUser(id, `${id}@Example.com`, "Test User"))._id;

test("signing in again keeps the role", async () => {
  const id = await make("a");
  await (await collections()).users.updateOne({ _id: id }, { $set: { role: "admin" } });
  await u.upsertUser(id, "a@example.com", "New Name");
  const user = (await u.findUser(id))!;
  assert.deepEqual([user.role, user.name, user.email], ["admin", "New Name", "a@example.com"]);
});
test("exam is marked on the server, once, within time", async () => {
  const id = await make("c"), course = e.examList()[0].course;
  const first = await e.startAttempt(id, course);
  assert.equal(await e.startAttempt(id, course), first);
  const rightFor = async (a: string) => Object.fromEntries(e.questionsOf((await e.getAttempt(a))!).map((q) => [q.id, q.answer]));
  const right = await rightFor(first);
  await e.submitAttempt("someone-else", first, right);
  assert.equal((await e.getAttempt(first))!.finished, null);
  await e.submitAttempt(id, first, right);
  assert.equal((await e.getAttempt(first))!.passed, true);
  await e.submitAttempt(id, first, {});
  assert.equal((await e.getAttempt(first))!.passed, true);
  const late = await e.startAttempt(id, course);
  await (await collections()).attempts.updateOne({ _id: late }, { $set: { started: 0 } });
  await e.submitAttempt(id, late, await rightFor(late));
  assert.equal((await e.getAttempt(late))!.score, 0);
});
