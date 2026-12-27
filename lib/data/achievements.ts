import type { Achievement } from "../types/index.ts";
import { streak } from "../utils/dates.ts";

const done = (p: { completed: Record<string, string> }, prefix = "") => Object.keys(p.completed).filter((k) => k.startsWith(prefix)).length;
export const achievements: Achievement[] = [
  { id: "first", title: "First step", description: "Complete one lesson.", earned: (p) => done(p) >= 1 },
  { id: "five", title: "Getting serious", description: "Complete five lessons.", earned: (p) => done(p) >= 5 },
  { id: "streak3", title: "Three-day streak", description: "Study three days in a row.", earned: (p) => streak(p.activity) >= 3 },
  { id: "perfect", title: "Full marks", description: "Score 100% on a quiz.", earned: (p) => Object.values(p.quizScores).includes(100) },
  { id: "solver", title: "Problem solver", description: "Mark three exercises solved.", earned: (p) => Object.keys(p.solved).length >= 3 },
  { id: "os", title: "Kernel explorer", description: "Complete three OS lessons.", earned: (p) => done(p, "operating-systems/") >= 3 },
];
