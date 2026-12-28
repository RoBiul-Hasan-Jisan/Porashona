export type Lang = "en" | "bn";
export interface Text { en: string; bn: string }
export type Level = "Beginner" | "Intermediate" | "Advanced";
export type Difficulty = "Easy" | "Medium" | "Hard";
export type CategoryId = "programming" | "dsa" | "os" | "ml" | "se";
export type CodeLanguage = "c" | "cpp" | "python" | "java" | "javascript" | "typescript" | "sql";

export type VisualizerId =
  | "sorting" | "searching" | "graph" | "stack-queue" | "scheduling" | "paging"
  | "deadlock" | "allocation" | "regression" | "classification" | "kmeans" | "overfitting";

export interface QuizQuestion { id: string; prompt: string; options: string[]; answer: number; explanation: string }
export interface Quiz { id: string; questions: QuizQuestion[] }

export interface CodeExample { language: CodeLanguage; source: string; output: string }

export interface Lesson {
  slug: string;
  title: string;
  titleBn?: string;
  minutes: number;
  objectives: string[];
  intro: Text;
  explanation: string[];
  /** Ordered steps, rendered as a flow diagram. */
  flow: string[];
  formula?: string;
  code?: CodeExample;
  visualizer?: VisualizerId;
  mistakes: string[];
  quiz: Quiz;
  practice: string[];
  /** Long-form reference lesson; its body and quiz live in lib/data/notes/<course>.json. */
  notes?: boolean;
}

export interface Module { id: string; title: string; titleBn?: string; lessons: Lesson[] }

export interface Course {
  slug: string;
  title: string;
  category: CategoryId;
  summary: Text;
  level: Level;
  hours: number;
  author: string;
  prerequisites: string[];
  outcomes: string[];
  modules: Module[];
  /** Topics on the syllabus whose lessons are not written yet. */
  planned: string[];
  related: string[];
}

export interface Exercise {
  id: string; title: string; subject: CategoryId; topic: string; difficulty: Difficulty;
  language: "any" | CodeLanguage; statement: string; inputFormat: string; outputFormat: string;
  constraints: string[]; exampleInput: string; exampleOutput: string; explanation: string; lesson?: string;
}

export interface RoadmapStep { id: string; title: string; detail: string; hours: number; course?: string; lessons?: string[] }
export interface Roadmap { slug: string; title: string; summary: string; prerequisites: string[]; steps: RoadmapStep[] }

export type ResourceCategory =
  | "Lecture Notes" | "PDF Resources" | "Cheat Sheets" | "Programming References"
  | "University Exam Preparation" | "Previous Questions" | "Project Ideas"
  | "Recommended Books" | "External Learning Resources";

export interface Resource { id: string; title: string; category: ResourceCategory; description: string; tags: string[]; url?: string }

export interface StudentProgress {
  completed: Record<string, string>;   // "course/lesson" -> ISO day
  bookmarks: string[];
  quizScores: Record<string, number>;  // "course/lesson" -> percent
  solved: Record<string, string>;      // exercise id -> ISO day
  history: { exercise: string; action: "ran" | "solved" | "unsolved"; at: string }[];
  activity: Record<string, number>;    // ISO day -> actions
  last?: string;
  recent: string[];                    // course slugs, newest first
  roadmapSteps: string[];
  weeklyGoal: number;
}

export interface Achievement { id: string; title: string; description: string; earned: (p: StudentProgress) => boolean }
