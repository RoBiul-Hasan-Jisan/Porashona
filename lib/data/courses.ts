import type { CategoryId, Course, Lesson } from "../types/index.ts";
import { pythonModules } from "./python.ts";
import { dsaModules } from "./dsa.ts";
import { osModules } from "./os.ts";
import { mlModules } from "./ml.ts";
import { languageCourses } from "./languages.ts";
import { extraCourses, extraModules } from "./imported.ts";

const author = "Porashona CSE (draft, awaiting review)";
const hours = (c: Omit<Course, "hours">): Course => ({ ...c, hours: Math.max(1, Math.round(c.modules.flatMap((m) => m.lessons).reduce((s, l) => s + l.minutes, 0) / 60 * 2)) });

export const categories: { id: CategoryId; title: string; blurb: string }[] = [
  { id: "programming", title: "Programming Languages", blurb: "Syntax, semantics and habits that carry across languages." },
  { id: "dsa", title: "Data Structures & Algorithms", blurb: "Watch algorithms move, then count what they cost." },
  { id: "os", title: "Operating Systems", blurb: "Schedule processes, fault pages and break deadlocks." },
  { id: "ml", title: "Machine Learning & AI", blurb: "Turn the knobs and watch a model change." },
  { id: "se", title: "Software Engineering", blurb: "Plan, design and ship software as a team." },
];

const baseCourses: Course[] = [
  hours({ slug: "python", title: "Python", category: "programming", level: "Beginner", author, modules: pythonModules,
    summary: { en: "From first print statement to small projects.", bn: "শুরু থেকে ছোট project পর্যন্ত Python শিখুন।" },
    prerequisites: ["No prior programming needed"], outcomes: ["Write programs with functions and collections", "Model problems with classes", "Handle files and errors"], planned: [], related: ["dsa", "machine-learning"] }),
  hours({ slug: "dsa", title: "Data Structures and Algorithms", category: "dsa", level: "Intermediate", author, modules: dsaModules,
    summary: { en: "Visualise searching, sorting and graph traversal.", bn: "Algorithm চোখে দেখে বুঝুন।" },
    prerequisites: ["Loops, functions and arrays in any language"], outcomes: ["Analyse time and space cost", "Choose a suitable data structure", "Trace classic algorithms by hand"],
    planned: ["Strings", "Hash Tables", "Binary Trees", "Binary Search Trees", "Heaps", "Greedy Algorithms", "Dynamic Programming", "Backtracking", "Advanced Problem Solving"], related: ["cpp", "python"] }),
  hours({ slug: "operating-systems", title: "Operating Systems", category: "os", level: "Intermediate", author, modules: osModules,
    summary: { en: "Processes, scheduling, deadlock and memory, with simulators.", bn: "Simulator দিয়ে OS-এর কঠিন বিষয় সহজ করুন।" },
    prerequisites: ["Basic programming", "Computer organisation is helpful"], outcomes: ["Solve scheduling problems", "Analyse deadlock", "Trace page replacement"],
    planned: ["OS Architecture", "Process Synchronization", "Critical Sections", "Semaphores", "Segmentation", "Disk Scheduling"], related: ["c", "dsa"] }),
  hours({ slug: "machine-learning", title: "Machine Learning", category: "ml", level: "Intermediate", author, modules: mlModules,
    summary: { en: "Regression, evaluation, clustering and overfitting through experiments.", bn: "পরীক্ষা করে করে Machine Learning বুঝুন।" },
    prerequisites: ["Python basics", "School-level algebra"], outcomes: ["Explain how training reduces loss", "Evaluate a classifier honestly", "Spot overfitting"],
    planned: ["NumPy", "Pandas", "Matplotlib", "Logistic Regression", "Decision Trees", "Random Forest", "K-Nearest Neighbors", "Naive Bayes", "Support Vector Machines", "Model Deployment Basics"], related: ["python"] }),
  ...languageCourses,
];
const withExtra = (c: Course): Course => {
  const extra = extraModules[c.slug];
  if (!extra) return c;
  const more = Math.round(extra.flatMap((m) => m.lessons).reduce((s, l) => s + l.minutes, 0) / 60);
  return { ...c, hours: c.hours + more, modules: [...c.modules, ...extra] };
};
export const courses: Course[] = [...baseCourses.map(withExtra), ...extraCourses];

export const getCourse = (slug: string) => courses.find((c) => c.slug === slug);
export const lessonsOf = (course: Course): Lesson[] => course.modules.flatMap((m) => m.lessons);
export const lessonCount = courses.reduce((s, c) => s + lessonsOf(c).length, 0);
/** Lightweight index for client components, so they need not bundle full lesson bodies. */
export const lessonIndex = courses.flatMap((c) => lessonsOf(c).map((l) => ({ key: `${c.slug}/${l.slug}`, course: c.slug, courseTitle: c.title, title: l.title })));
