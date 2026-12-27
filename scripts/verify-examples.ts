// Compiles/runs every lesson code example and checks that the printed output matches.
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { courses, lessonsOf } from "../lib/data/courses.ts";

let checked = 0, failed = 0;
for (const c of courses) for (const l of lessonsOf(c)) {
  if (!l.code) continue;
  const { language, source, output } = l.code, dir = mkdtempSync(join(tmpdir(), "ex-"));
  const run = (cmd: string, args: string[], input?: string) => execFileSync(cmd, args, { cwd: dir, encoding: "utf8", input });
  const file = (name: string) => { writeFileSync(join(dir, name), source); return name; };
  try {
    let got = "";
    if (language === "python") got = run("python3", [file("main.py")]);
    if (language === "javascript") got = run("node", [file("main.js")]);
    if (language === "typescript") got = run("node", ["--experimental-strip-types", "--no-warnings", file("main.ts")]);
    if (language === "c") { run("gcc", [file("main.c"), "-o", "m"]); got = run("./m", []); }
    if (language === "cpp") { run("g++", ["-std=c++17", file("main.cpp"), "-o", "m"]); got = run("./m", []); }
    if (language === "java") { run("javac", [file("Main.java")]); got = run("java", ["Main"]); }
    if (language === "sql") got = run("python3", ["-c", "import sqlite3,sys\ndb=sqlite3.connect(':memory:')\nfor s in sys.stdin.read().split(';'):\n    for r in db.execute(s): print('|'.join(map(str,r)))"], source);
    checked++;
    if (got.trimEnd() !== output.trimEnd()) { failed++; console.log("MISMATCH", c.slug, l.slug, JSON.stringify(got)); }
  } catch (e) { failed++; console.log("ERROR", c.slug, l.slug, (e as Error).message.slice(0, 300)); }
}
console.log(`${checked} examples run, ${failed} failed`);
process.exit(failed ? 1 : 0);
