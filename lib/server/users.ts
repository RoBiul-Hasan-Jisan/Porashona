import { collections, type UserDoc } from "./db.ts";

export type User = UserDoc;

/** Called after Firebase has confirmed who this is. The role and plan are never taken from the browser. */
export async function upsertUser(uid: string, email: string, name?: string): Promise<User> {
  const { users } = await collections();
  email = email.trim().toLowerCase();
  const clean = (name ?? "").trim().slice(0, 60);
  await users.updateOne({ _id: uid }, {
    $set: { email, ...(clean && { name: clean }) },
    $setOnInsert: { role: "student", proUntil: 0, created: Date.now(), ...(!clean && { name: email.split("@")[0] }) },
  }, { upsert: true });
  return (await users.findOne({ _id: uid }))!;
}
export async function findUser(uid: string) {
  const { users } = await collections();
  return users.findOne({ _id: uid });
}
