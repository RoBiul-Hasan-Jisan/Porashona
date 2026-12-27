import type { CodeLanguage, Lesson, VisualizerId } from "../types/index.ts";

interface Draft {
  objectives: string[]; en: string; bn: string; explain: string[]; flow: string[]; formula?: string;
  code?: [CodeLanguage, string, string]; viz?: VisualizerId; mistakes: string[];
  quiz: [string, string[], number, string][]; practice: string[];
}
export const lesson = (slug: string, title: string, minutes: number, d: Draft): Lesson => ({
  slug, title, minutes, objectives: d.objectives, intro: { en: d.en, bn: d.bn }, explanation: d.explain, flow: d.flow,
  formula: d.formula, visualizer: d.viz, mistakes: d.mistakes, practice: d.practice,
  code: d.code && { language: d.code[0], source: d.code[1], output: d.code[2] },
  quiz: { id: slug, questions: d.quiz.map(([prompt, options, answer, explanation], i) => ({ id: `${slug}-${i}`, prompt, options, answer, explanation })) },
});
