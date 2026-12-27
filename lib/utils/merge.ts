import type { StudentProgress } from "../types/index.ts";

const max = (a: Record<string, number>, b: Record<string, number>) => Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map((k) => [k, Math.max(a[k] ?? 0, b[k] ?? 0)]));
const union = (a: string[], b: string[]) => [...new Set([...a, ...b])];
/** Combines work done while signed out with what the account already holds. */
export const mergeProgress = (local: StudentProgress, saved: StudentProgress): StudentProgress => ({
  ...saved, ...local,
  completed: { ...saved.completed, ...local.completed }, solved: { ...saved.solved, ...local.solved },
  quizScores: max(local.quizScores, saved.quizScores), activity: max(local.activity, saved.activity),
  bookmarks: union(local.bookmarks, saved.bookmarks), roadmapSteps: union(local.roadmapSteps, saved.roadmapSteps),
  recent: union(local.recent, saved.recent).slice(0, 4), history: local.history.length ? local.history : saved.history,
});
