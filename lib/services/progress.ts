import type { StudentProgress } from "../types/index.ts";

/** Persistence boundary. Swap this implementation for an API client when auth and a backend exist. */
export interface ProgressStore {
  get(): StudentProgress;
  set(next: StudentProgress): void;
  subscribe(listener: () => void): () => void;
}

export const emptyProgress: StudentProgress = {
  completed: {}, bookmarks: [], quizScores: {}, solved: {}, history: [],
  activity: {}, recent: [], roadmapSteps: [], weeklyGoal: 5,
};

const KEY = "porashona.progress.v1";
let cache: StudentProgress | undefined;
const listeners = new Set<() => void>();

export const localProgressStore: ProgressStore = {
  get() {
    if (!cache) {
      try { cache = { ...emptyProgress, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") }; }
      catch { cache = emptyProgress; }
    }
    return cache!;
  },
  set(next) {
    cache = next;
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* storage blocked: keep in memory */ }
    listeners.forEach((l) => l());
  },
  subscribe(listener) {
    listeners.add(listener);
    const onStorage = (e: StorageEvent) => { if (e.key === KEY) { cache = undefined; listener(); } };
    window.addEventListener("storage", onStorage);
    return () => { listeners.delete(listener); window.removeEventListener("storage", onStorage); };
  },
};
