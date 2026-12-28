import { MongoClient, type Db } from "mongodb";

export interface UserDoc { _id: string; email: string; name: string; role: "student" | "admin"; progress?: string; created: number }
export interface AttemptDoc { _id: string; userId: string; course: string; questions: string[]; started: number; finished: number | null; score: number | null; passed: boolean }

const cache = globalThis as { porashonaDb?: Promise<Db> };

async function connect(): Promise<Db> {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set. See .env.example.");
  const db = (await new MongoClient(process.env.DATABASE_URL, { serverSelectionTimeoutMS: 10_000 }).connect())
    // always our own database: the address may name another app's (such as Amni), whose collections clash with ours
    .db(process.env.DATABASE_NAME || "porashona");
  const unique = { unique: true };
  await Promise.all([
    db.collection("users").createIndex({ email: 1 }, unique),
    db.collection("attempts").createIndex({ userId: 1, started: -1 }),
  ]);
  return db;
}

export async function collections() {
  cache.porashonaDb ??= connect().catch((e) => { cache.porashonaDb = undefined; throw e; });
  const db = await cache.porashonaDb;
  return {
    users: db.collection<UserDoc>("users"),
    attempts: db.collection<AttemptDoc>("attempts"),
  };
}

/** Tests supply their own database object here. */
export const useDatabase = (db: unknown) => { cache.porashonaDb = Promise.resolve(db as Db); };
