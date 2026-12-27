"use client";
import { useCallback, useSyncExternalStore } from "react";
import { emptyProgress, localProgressStore as store } from "@/lib/services/progress";
import type { StudentProgress } from "@/lib/types";
import { isoDay } from "@/lib/utils/dates";

const active = (p: StudentProgress): StudentProgress => ({ ...p, activity: { ...p.activity, [isoDay()]: (p.activity[isoDay()] ?? 0) + 1 } });
const update = (fn: (p: StudentProgress) => StudentProgress) => store.set(fn(store.get()));
const noop = () => () => {};

export function useProgress() {
  const progress = useSyncExternalStore(store.subscribe, store.get, () => emptyProgress);
  const ready = useSyncExternalStore(noop, () => true, () => false);

  const toggleComplete = useCallback((key: string) => update((p) => {
    const completed = { ...p.completed };
    if (completed[key]) { delete completed[key]; return { ...p, completed }; }
    completed[key] = isoDay();
    return active({ ...p, completed });
  }), []);
  const toggleBookmark = useCallback((key: string) => update((p) => ({
    ...p, bookmarks: p.bookmarks.includes(key) ? p.bookmarks.filter((b) => b !== key) : [key, ...p.bookmarks],
  })), []);
  const visit = useCallback((key: string) => update((p) => {
    const course = key.split("/")[0];
    return { ...p, last: key, recent: [course, ...p.recent.filter((c) => c !== course)].slice(0, 4) };
  }), []);
  const saveQuiz = useCallback((key: string, score: number) => update((p) =>
    active({ ...p, quizScores: { ...p.quizScores, [key]: Math.max(score, p.quizScores[key] ?? 0) } })), []);
  const recordExercise = useCallback((exercise: string, action: "ran" | "solved" | "unsolved") => update((p) => {
    const solved = { ...p.solved };
    if (action === "solved") solved[exercise] = isoDay();
    if (action === "unsolved") delete solved[exercise];
    const next = { ...p, solved, history: [{ exercise, action, at: new Date().toISOString() }, ...p.history].slice(0, 50) };
    return action === "unsolved" ? next : active(next);
  }), []);
  const toggleStep = useCallback((id: string) => update((p) => ({
    ...p, roadmapSteps: p.roadmapSteps.includes(id) ? p.roadmapSteps.filter((s) => s !== id) : [...p.roadmapSteps, id],
  })), []);
  const setGoal = useCallback((n: number) => update((p) => ({ ...p, weeklyGoal: n })), []);

  return { progress, ready, toggleComplete, toggleBookmark, visit, saveQuiz, recordExercise, toggleStep, setGoal };
}
