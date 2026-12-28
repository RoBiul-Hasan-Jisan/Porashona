import type { Course, Lesson, Module, VisualizerId } from "../types/index.ts";
import index from "./notes-index.json" with { type: "json" };

/* Reference lessons brought over from the Amni project. Only titles and summaries are here,
   so client bundles stay small; lesson bodies are loaded by the lesson page. */
type Row = { slug: string; title: string; minutes: number; summary: string; visualizer?: string; part?: string; titleBn?: string; partBn?: string };
const rows = index as Record<string, Row[]>;
const toLesson = (r: Row): Lesson => ({
  slug: r.slug, title: r.title, titleBn: r.titleBn, minutes: r.minutes, notes: true, visualizer: r.visualizer as VisualizerId | undefined,
  intro: { en: r.summary, bn: r.summary }, objectives: [], explanation: [], flow: [], mistakes: [], practice: [],
  quiz: { id: r.slug, questions: [] },
});
const notesModule = (course: string, title: string, keep: (r: Row) => boolean = () => true): Module =>
  ({ id: `${course}-${title}`, title, lessons: rows[course].filter(keep).map(toLesson) });

const hoursOf = (modules: Module[]) => Math.max(1, Math.round(modules.flatMap((m) => m.lessons).reduce((s, l) => s + l.minutes, 0) / 60));
const course = (c: Omit<Course, "hours" | "author" | "planned">, planned: string[] = []): Course =>
  ({ ...c, planned, author: "Amni project (awaiting review)", hours: hoursOf(c.modules) });

/** One module for each part of the operating systems course. */
const osParts = [...new Set(rows["operating-systems"].map((r) => r.part))].map((part) =>
  ({ ...notesModule("operating-systems", part!, (r) => r.part === part), titleBn: rows["operating-systems"].find((r) => r.part === part)?.partBn }));

export const extraModules: Record<string, Module[]> = {
  python: [notesModule("python", "Python reference notes")],
  dsa: [notesModule("dsa", "Data structure and graph notes")],
  "operating-systems": osParts,
  "machine-learning": [notesModule("machine-learning", "Data preparation and model notes")],
};

export const extraCourses: Course[] = [
  course({ slug: "oop", title: "Object-Oriented Programming", category: "programming", level: "Intermediate",
    summary: { en: "Classes, inheritance, SOLID, patterns and exam questions in C++ and Java.", bn: "C++ ও Java দিয়ে OOP-এর ধারণা ও পরীক্ষার প্রশ্ন।" },
    prerequisites: ["Basic C++ or Java"], outcomes: ["Design classes with clear responsibilities", "Compare OOP features in C++ and Java", "Answer common university exam questions"], related: ["cpp", "java"],
    modules: [notesModule("oop", "Concepts", (r) => !r.slug.startsWith("exam")), notesModule("oop", "Exam preparation", (r) => r.slug.startsWith("exam"))] }),
  course({ slug: "software-engineering", title: "Software Engineering", category: "se", level: "Intermediate",
    summary: { en: "Life cycle models, requirements, Scrum and design patterns.", bn: "SDLC, Scrum এবং design pattern।" },
    prerequisites: ["Some programming experience"], outcomes: ["Choose a process model", "Recognise common design patterns"], related: ["oop"],
    modules: [notesModule("software-engineering", "Process and design")] }, ["Software Testing", "Agile Practices"]),
  course({ slug: "deep-learning", title: "Deep Learning", category: "ml", level: "Intermediate",
    summary: { en: "An introduction to neural networks and the main network families.", bn: "Neural network-এর পরিচিতি ও প্রধান ধরনগুলো।" },
    prerequisites: ["Machine Learning basics"], outcomes: ["Describe how a network learns", "Tell MLP, CNN, RNN and other families apart"], related: ["machine-learning", "ai-engineering"],
    modules: [notesModule("deep-learning", "Foundations")] }, ["Backpropagation", "Optimizers", "Transformers"]),
  course({ slug: "ai-engineering", title: "AI Engineering", category: "ml", level: "Intermediate",
    summary: { en: "Language models, retrieval, serving and safe deployment.", bn: "Language model, retrieval ও deployment।" },
    prerequisites: ["Python basics", "Machine Learning basics"], outcomes: ["Build a small retrieval pipeline", "Test its answers", "Serve and monitor it"], related: ["python", "deep-learning"],
    modules: [notesModule("ai-engineering", "From model to product")] }),
];
