import type { Resource, ResourceCategory } from "../types/index.ts";

export const resourceCategories: ResourceCategory[] = ["Lecture Notes", "PDF Resources", "Cheat Sheets", "Programming References", "University Exam Preparation", "Previous Questions", "Project Ideas", "Recommended Books", "External Learning Resources"];
const R = (id: string, title: string, category: ResourceCategory, description: string, tags: string[], url?: string): Resource => ({ id, title, category, description, tags, url });

export const resources: Resource[] = [
  R("ostep", "Operating Systems: Three Easy Pieces", "Lecture Notes", "A free online OS textbook with short, readable chapters.", ["OS"], "https://pages.cs.wisc.edu/~remzi/OSTEP/"),
  R("py-docs", "The Python Tutorial", "Programming References", "The official tutorial from python.org.", ["Python"], "https://docs.python.org/3/tutorial/"),
  R("cppref", "cppreference", "Programming References", "Reference for the C and C++ languages and libraries.", ["C", "C++"], "https://en.cppreference.com/"),
  R("mdn", "MDN JavaScript Guide", "Programming References", "Detailed JavaScript documentation.", ["JavaScript"], "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide"),
  R("ts", "TypeScript Handbook", "Programming References", "The official handbook.", ["TypeScript"], "https://www.typescriptlang.org/docs/handbook/intro.html"),
  R("pg", "PostgreSQL Tutorial", "Programming References", "SQL basics in the official PostgreSQL docs.", ["SQL", "Databases"], "https://www.postgresql.org/docs/current/tutorial.html"),
  R("cpalg", "CP-Algorithms", "Cheat Sheets", "Concise explanations and code for contest algorithms.", ["DSA"], "https://cp-algorithms.com/"),
  R("bigo", "Big-O Cheat Sheet", "Cheat Sheets", "Common data structure and sorting costs on one page.", ["DSA"], "https://www.bigocheatsheet.com/"),
  R("cses", "CSES Problem Set", "University Exam Preparation", "Graded problems that cover standard algorithm topics.", ["DSA", "Practice"], "https://cses.fi/problemset/"),
  R("idea-sched", "Project idea: scheduler visualiser", "Project Ideas", "Extend the CPU simulator with multilevel feedback queues and export the Gantt chart.", ["OS"]),
  R("idea-result", "Project idea: result management API", "Project Ideas", "Store courses and marks, compute CGPA and expose a small REST API.", ["Backend", "SQL"]),
  R("idea-spam", "Project idea: Bangla spam detector", "Project Ideas", "Collect messages with consent, label them, train a classifier and report precision and recall.", ["ML"]),
  R("idea-predictor", "Project idea: prediction model on a public dataset", "Project Ideas", "State the problem and data source, keep train and test data apart, compare against a simple baseline and write run instructions.", ["ML"]),
  R("idea-rag", "Project idea: question answering with retrieval", "Project Ideas", "Cite the retrieved passages, record at least 10 test questions, keep API keys out of the repository and record a demo.", ["AI"]),
  R("clrs", "Introduction to Algorithms (Cormen et al.)", "Recommended Books", "The standard algorithms reference. Check your library.", ["DSA"]),
  R("osc", "Operating System Concepts (Silberschatz et al.)", "Recommended Books", "A common university OS textbook.", ["OS"]),
  R("islr", "An Introduction to Statistical Learning", "Recommended Books", "Approachable ML theory; the authors offer a free PDF.", ["ML"], "https://www.statlearning.com/"),
  R("visualgo", "VisuAlgo", "External Learning Resources", "Algorithm animations from the National University of Singapore.", ["DSA"], "https://visualgo.net/en"),
  R("mlcc", "Google Machine Learning Crash Course", "External Learning Resources", "A practical introduction with exercises.", ["ML"], "https://developers.google.com/machine-learning/crash-course"),
  R("sklearn", "scikit-learn User Guide", "External Learning Resources", "How the common algorithms work and how to call them.", ["ML", "Python"], "https://scikit-learn.org/stable/user_guide.html"),
];
