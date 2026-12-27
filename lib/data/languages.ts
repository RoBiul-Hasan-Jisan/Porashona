import { lesson as L } from "./lesson.ts";
import type { CodeLanguage, Course } from "../types/index.ts";

const starter = (slug: string, title: string, lang: CodeLanguage, d: { en: string; bn: string; src: string; out: string; flow: string[]; mistake: string; q: [string, string[], number, string]; task: string; planned: string[]; prereq?: string[] }): Course => ({
  slug, title, category: "programming", level: "Beginner", hours: 1, author: "Porashona CSE (draft, awaiting review)",
  summary: { en: d.en, bn: d.bn }, prerequisites: d.prereq ?? ["No prior programming needed"],
  outcomes: [`Write, run and explain a first ${title} program`], planned: d.planned, related: ["python", "dsa"],
  modules: [{ id: `${slug}-start`, title: "Getting started", lessons: [L("first-program", `Your first ${title} program`, 15, {
    objectives: ["Understand the structure of a program", "Print results"], en: d.en, bn: d.bn,
    explain: ["Read the example line by line, then change one thing at a time and predict the result."],
    flow: d.flow, code: [lang, d.src, d.out], mistakes: [d.mistake], quiz: [d.q], practice: [d.task],
  })] }],
});

export const languageCourses: Course[] = [
starter("c", "C Programming", "c", { en: "C compiles to machine code and shows how memory works.", bn: "C language দিয়ে memory ও pointer কীভাবে কাজ করে তা পরিষ্কার বোঝা যায়।",
  src: '#include <stdio.h>\nint main(void) {\n    int x = 10;\n    int *p = &x;\n    *p = 25;\n    printf("%d\\n", x);\n    return 0;\n}', out: "25", flow: ["Source", "Compiler", "Linker", "Executable"],
  mistake: "Using an uninitialised pointer.", q: ["What does &x give?", ["The value", "The address", "The type"], 1, "& is the address-of operator."], task: "Swap two integers through pointers.", planned: ["Arrays and Strings", "Pointers in depth", "Structures", "Dynamic Memory", "File I/O"] }),
starter("cpp", "C++", "cpp", { en: "C++ adds classes, templates and the STL to C.", bn: "C++-এ class, template এবং STL আছে, competitive programming-এ খুব জনপ্রিয়।",
  src: '#include <iostream>\n#include <vector>\n#include <algorithm>\nint main() {\n    std::vector<int> v{3, 1, 2};\n    std::sort(v.begin(), v.end());\n    for (int x : v) std::cout << x;\n    std::cout << "\\n";\n}', out: "123", flow: ["Source", "Compiler", "Linker", "Executable"],
  mistake: "Indexing a vector past its size.", q: ["std::sort orders a range in…", ["O(n log n)", "O(n²)", "O(n)"], 0, "Guaranteed since C++11."], task: "Sort a vector in descending order.", planned: ["STL Containers", "Classes", "Templates", "Smart Pointers"], prereq: ["Basic C is helpful"] }),
starter("java", "Java", "java", { en: "Java is a typed, object-oriented language that runs on the JVM.", bn: "Java code প্রথমে bytecode হয়, তারপর JVM-এ চলে।",
  src: 'public class Main {\n    public static void main(String[] args) {\n        String s = "BUET";\n        System.out.println(new StringBuilder(s).reverse());\n    }\n}', out: "TEUB", flow: ["Source", "javac", "Bytecode", "JVM"],
  mistake: "Comparing strings with == instead of equals().", q: ["What runs Java bytecode?", ["JVM", "javac", "The linker"], 0, "The Java Virtual Machine."], task: "Check whether a string is a palindrome.", planned: ["Classes and Interfaces", "Collections", "Exceptions", "Generics", "Concurrency"] }),
starter("javascript", "JavaScript", "javascript", { en: "JavaScript runs in every browser and on servers with Node.js.", bn: "JavaScript browser এবং server দুই জায়গাতেই চলে।",
  src: 'const marks = [72, 85, 91];\nconst avg = marks.reduce((s, m) => s + m, 0) / marks.length;\nconsole.log(avg.toFixed(2));', out: "82.67", flow: ["Source", "Engine", "Event loop", "Output"],
  mistake: "Using == and getting surprising type coercion.", q: ["typeof [] is…", ["array", "object", "list"], 1, "Arrays are objects."], task: "Filter the marks above 80.", planned: ["Functions and Closures", "Arrays and Objects", "DOM", "Async and Promises"] }),
starter("typescript", "TypeScript", "typescript", { en: "TypeScript adds static types to JavaScript.", bn: "TypeScript code চালানোর আগেই type-এর ভুল ধরিয়ে দেয়।",
  src: 'interface Student { name: string; cgpa: number }\nconst s: Student = { name: "Nila", cgpa: 3.8 };\nconsole.log(`${s.name}: ${s.cgpa}`);', out: "Nila: 3.8", flow: ["TypeScript", "Type check", "JavaScript", "Run"],
  mistake: "Using any and losing the benefit of types.", q: ["Types exist…", ["Only at compile time", "Only at run time", "Both"], 0, "They are erased in the output."], task: "Add an optional department field.", planned: ["Unions and Narrowing", "Generics", "Utility Types"], prereq: ["JavaScript basics"] }),
starter("sql", "SQL", "sql", { en: "SQL asks questions of relational data.", bn: "SQL দিয়ে database-এর table থেকে data খোঁজা ও সাজানো হয়।",
  src: "CREATE TABLE student (name TEXT, dept TEXT, cgpa REAL);\nINSERT INTO student VALUES ('Nila','CSE',3.8), ('Rafi','EEE',3.5), ('Arif','CSE',3.2);\nSELECT dept, COUNT(*) FROM student GROUP BY dept ORDER BY dept;", out: "CSE|2\nEEE|1", flow: ["FROM", "WHERE", "GROUP BY", "SELECT", "ORDER BY"],
  mistake: "Forgetting WHERE in UPDATE or DELETE.", q: ["Which filters groups?", ["WHERE", "HAVING", "ORDER BY"], 1, "HAVING applies after grouping."], task: "List CSE students with CGPA above 3.5.", planned: ["Joins", "Subqueries", "Normalisation", "Indexes and Transactions"] }),
];
