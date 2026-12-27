import { test } from "node:test";
import assert from "node:assert/strict";
import { collections, useDatabase } from "../lib/server/db.ts";
import { memoryDb } from "../lib/server/memory-db.ts";

useDatabase(memoryDb());
const u = await import("../lib/server/users.ts");
const b = await import("../lib/server/billing.ts");
const e = await import("../lib/server/exams.ts");
const { premiumKeys } = await import("../lib/access.ts");

const make = async (id: string) => (await u.upsertUser(id, `${id}@Example.com`, "Test User"))._id;
const get = async (id: string) => (await u.findUser(id))!;

test("signing in again keeps the role and plan", async () => {
  const id = await make("a");
  await (await collections()).users.updateOne({ _id: id }, { $set: { role: "admin", proUntil: 5 } });
  await u.upsertUser(id, "a@example.com", "New Name");
  const user = await get(id);
  assert.deepEqual([user.role, user.proUntil, user.name, user.email], ["admin", 5, "New Name", "a@example.com"]);
});
test("plans grant, extend and expire", async () => {
  const id = await make("b");
  assert.equal(await b.hasPro(await get(id)), false);
  await b.activate(id, "monthly", "mock");
  const first = (await get(id)).proUntil;
  await b.activate(id, "monthly", "mock");
  assert.equal((await get(id)).proUntil - first, 30 * 86_400_000);
  await (await collections()).users.updateOne({ _id: id }, { $set: { proUntil: 1 } });
  assert.equal(await b.hasPro(await get(id)), false);
});
test("coaching seats and removal", async () => {
  const owner = await make("owner");
  await b.activate(owner, "coaching", "mock");
  const team = (await b.teamOf(await get(owner)))!;
  await (await collections()).teams.updateOne({ _id: team._id }, { $set: { seats: 1 } });
  const s1 = await make("s1"), s2 = await make("s2");
  await b.joinTeam(await get(s1), team.code.toLowerCase());
  assert.equal(await b.hasPro(await get(s1)), true);
  await assert.rejects(async () => b.joinTeam(await get(s2), team.code), /seats/);
  await b.removeMember(s2, s1); // only the owner may remove
  assert.equal(await b.hasPro(await get(s1)), true);
  await b.removeMember(owner, s1);
  assert.equal(await b.hasPro(await get(s1)), false);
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
test("first two reference lessons stay free", () => {
  assert.equal(premiumKeys.has("oop/classes"), false);
  assert.ok(premiumKeys.size > 50);
  assert.equal(premiumKeys.has("python/introduction"), false);
});
