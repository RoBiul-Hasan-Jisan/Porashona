import type { CodeLanguage } from "../types/index.ts";

export interface Submission { exercise: string; language: CodeLanguage; source: string }
export interface Verdict { verdict: "Accepted" | "Wrong Answer" | "Time Limit" | "Runtime Error" | "Unavailable"; message: string }
export interface JudgeProvider { available: boolean; submit(s: Submission): Promise<Verdict> }

/** No judge is implemented. Replace this with a provider backed by hidden test cases on a sandbox. */
export const judge: JudgeProvider = {
  available: false,
  async submit() { return { verdict: "Unavailable", message: "No online judge is connected, so nothing was graded." }; },
};
