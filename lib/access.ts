import { courses, lessonsOf } from "./data/courses.ts";

export const FREE_NOTES = 2;
/** Reference lessons beyond the first few of each course need a paid plan. */
export const premiumKeys: ReadonlySet<string> = new Set(courses.flatMap((c) =>
  lessonsOf(c).filter((l) => l.notes).slice(FREE_NOTES).map((l) => `${c.slug}/${l.slug}`)));
