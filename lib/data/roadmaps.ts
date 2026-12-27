import type { Roadmap, RoadmapStep } from "../types/index.ts";

const s = (id: string, title: string, detail: string, hours: number, course?: string, lessons?: string[]): RoadmapStep => ({ id, title, detail, hours, course, lessons });

export const roadmaps: Roadmap[] = [
  { slug: "beginner-to-programmer", title: "Beginner to Programmer", summary: "Go from zero to writing small programs on your own.", prerequisites: ["A computer and curiosity"], steps: [
    s("b1", "Python foundations", "Variables, operators, conditions and loops.", 8, "python", ["introduction", "variables-and-types", "operators", "conditionals", "loops"]),
    s("b2", "Functions and collections", "Organise code and data.", 8, "python", ["functions", "lists-and-tuples", "dictionaries-and-sets"]),
    s("b3", "Practice daily", "Solve the Easy exercises in the practice library.", 10),
    s("b4", "Build a project", "A result manager or expense tracker.", 12, "python", ["projects"]) ] },
  { slug: "cse-fundamentals", title: "CSE Fundamentals", summary: "The core ideas behind most university courses.", prerequisites: ["One programming language"], steps: [
    s("c1", "C and memory", "Addresses and pointers.", 10, "c"),
    s("c2", "Data structures", "Complexity, stacks and queues.", 20, "dsa", ["complexity", "stacks-and-queues"]),
    s("c3", "Operating systems", "Processes, scheduling and memory.", 25, "operating-systems"),
    s("c4", "Databases", "Relational queries with SQL.", 12, "sql") ] },
  { slug: "competitive-programming", title: "DSA for Competitive Programming", summary: "Analysis first, then the standard toolbox.", prerequisites: ["C++ or Python basics"], steps: [
    s("d1", "C++ essentials", "Fast I/O and the STL.", 10, "cpp"),
    s("d2", "Complexity, search and sort", "Know what will pass the time limit.", 15, "dsa", ["complexity", "searching", "sorting"]),
    s("d3", "Recursion and graphs", "BFS and DFS.", 20, "dsa", ["recursion", "bfs-and-dfs"]),
    s("d4", "Greedy and dynamic programming", "Study from the external resources while these lessons are being written.", 40),
    s("d5", "Contest practice", "Solve timed problem sets and upsolve.", 60) ] },
  { slug: "machine-learning-engineer", title: "Machine Learning Engineer", summary: "From Python to evaluating models honestly.", prerequisites: ["Algebra", "Basic probability"], steps: [
    s("m1", "Python", "Functions, collections and files.", 20, "python"),
    s("m2", "Core ML", "Regression, evaluation, clustering and overfitting.", 20, "machine-learning"),
    s("m3", "Data tooling", "NumPy, Pandas and Matplotlib from their official docs.", 20),
    s("m4", "End-to-end project", "Collect, clean, train, evaluate and report.", 30) ] },
  { slug: "ai-engineer", title: "AI Engineer", summary: "Python to a deployed question-answering app.", prerequisites: ["Basic programming"], steps: [
    s("a1", "Python and data foundations", "Functions, collections, errors and data preparation.", 20, "python"),
    s("a2", "Machine learning basics", "Supervised and unsupervised learning and features.", 20, "machine-learning"),
    s("a3", "LLM and RAG fundamentals", "Neural networks, embeddings and retrieval.", 20, "ai-engineering", ["llm-basics", "embeddings", "rag", "evaluating-rag"]),
    s("a4", "Deployment", "Serve your model and monitor it.", 12, "ai-engineering", ["serving-an-api", "shipping-safely"]),
    s("a5", "Projects", "Build the two AI projects listed under Resources.", 40) ] },
  { slug: "python-developer", title: "Python Developer", summary: "Write maintainable Python.", prerequisites: ["None"], steps: [
    s("p1", "Language basics", "The foundation module.", 10, "python", ["introduction", "variables-and-types", "operators", "conditionals", "loops", "functions"]),
    s("p2", "Data and objects", "Collections and OOP.", 12, "python", ["lists-and-tuples", "dictionaries-and-sets", "oop"]),
    s("p3", "Real programs", "Files, errors and modules.", 10, "python", ["file-handling", "exception-handling", "modules-and-packages"]),
    s("p4", "Testing and Git", "Learn unittest and version control.", 15) ] },
  { slug: "backend-developer", title: "Backend Developer", summary: "Serve data reliably.", prerequisites: ["Programming basics"], steps: [
    s("k1", "JavaScript", "The language of the web.", 15, "javascript"),
    s("k2", "TypeScript", "Types for larger codebases.", 10, "typescript"),
    s("k3", "SQL", "Model and query data.", 15, "sql"),
    s("k4", "HTTP APIs", "Build a REST API with authentication.", 30) ] },
];
