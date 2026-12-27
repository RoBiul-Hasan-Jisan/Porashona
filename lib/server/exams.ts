import { randomBytes, randomInt } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { courses } from "../data/courses.ts";
import index from "../data/notes-index.json" with { type: "json" };
import type { QuizQuestion } from "../types/index.ts";
import { collections, type AttemptDoc } from "./db.ts";

export const PASS_PERCENT = 70;
const GRACE = 30_000;
export type Attempt = AttemptDoc;

function bank(course: string): QuizQuestion[] {
  if (!Object.hasOwn(index, course)) return [];
  const notes = JSON.parse(readFileSync(join(process.cwd(), "lib", "data", "notes", `${course}.json`), "utf8")) as Record<string, { quiz: QuizQuestion[] }>;
  return Object.values(notes).flatMap((n) => n.quiz);
}
/** Courses with enough questions for an exam. One minute per question. */
export const examList = () => courses.map((c) => ({ course: c.slug, title: c.title, pool: bank(c.slug).length }))
  .filter((e) => e.pool >= 10).map((e) => ({ ...e, size: e.pool >= 40 ? 20 : 10 }));
export const questionsOf = (a: Attempt) => {
  const byId = new Map(bank(a.course).map((q) => [q.id, q]));
  return a.questions.map((id) => byId.get(id)!).filter(Boolean);
};
export const deadline = (a: Attempt) => a.started + a.questions.length * 60_000;
export async function getAttempt(id: string) {
  const { attempts } = await collections();
  return attempts.findOne({ _id: id });
}
export async function attemptsOf(userId: string) {
  const { attempts } = await collections();
  return attempts.find({ userId }).sort({ started: -1 }).toArray();
}

export async function startAttempt(userId: string, course: string): Promise<string> {
  const exam = examList().find((e) => e.course === course);
  if (!exam) throw new Error("There is no exam for this course.");
  const open = (await attemptsOf(userId)).find((a) => a.course === course && !a.finished && deadline(a) > Date.now());
  if (open) return open._id;
  const ids = bank(course).map((q) => q.id);
  for (let i = ids.length - 1; i > 0; i--) { const j = randomInt(i + 1); [ids[i], ids[j]] = [ids[j], ids[i]]; }
  const _id = randomBytes(12).toString("hex"), { attempts } = await collections();
  await attempts.insertOne({ _id, userId, course, questions: ids.slice(0, exam.size), started: Date.now(), finished: null, score: null, passed: false });
  return _id;
}

/** Marks the attempt on the server. Answers sent after the deadline score nothing. */
export async function submitAttempt(userId: string, id: string, answers: Record<string, number>) {
  const a = await getAttempt(id);
  if (!a || a.userId !== userId || a.finished) return;
  const questions = questionsOf(a), late = Date.now() > deadline(a) + GRACE;
  const score = late ? 0 : questions.filter((q) => answers[q.id] === q.answer).length;
  const { attempts } = await collections();
  await attempts.updateOne({ _id: id, finished: null }, { $set: { finished: Date.now(), score, passed: score * 100 >= PASS_PERCENT * questions.length } });
}
