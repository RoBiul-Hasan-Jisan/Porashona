// npm run content : turns content/operating-systems/*.md into the lesson data the site reads.
// Format: "# Module", "@@ slug | title | OSTEP chapter file (- for none) | visualizer", "## heading", "- list", "| table |",
// fenced code, and quizzes as "Q:", "* right", "- wrong", "= explanation".
import { readdirSync, readFileSync, writeFileSync } from "node:fs";

const COURSE = "operating-systems";
const root = new URL("..", import.meta.url);
const read = (p: string) => readFileSync(new URL(p, root), "utf8");
const notes = JSON.parse(read(`lib/data/notes/${COURSE}.json`));
const index = JSON.parse(read("lib/data/notes-index.json"));

type Block = Record<string, unknown>;
const rows: Record<string, unknown>[] = [];
const written = new Set<string>();

function parse(slug: string, lines: string[]) {
  const blocks: Block[] = [], quiz: { id: string; prompt: string; options: string[]; answer: number; explanation: string }[] = [];
  let list: string[] = [], table: string[][] = [], code: string[] | null = null, lang = "", right = "", wrong: string[] = [], prompt = "";
  const flush = () => { if (list.length) blocks.push({ list }); if (table.length) blocks.push({ rows: table }); list = []; table = []; };
  for (const line of lines) {
    if (code) { if (line.startsWith("```")) { blocks.push({ code: code.join("\n"), lang }); code = null; } else code.push(line); continue; }
    if (line.startsWith("```")) { flush(); code = []; lang = line.slice(3); continue; }
    if (line.startsWith("Q: ")) { flush(); prompt = line.slice(3); wrong = []; continue; }
    if (prompt) {
      if (line.startsWith("* ")) right = line.slice(2);
      else if (line.startsWith("- ")) wrong.push(line.slice(2));
      else if (line.startsWith("= ")) {
        const answer = (quiz.length + slug.length) % (wrong.length + 1); // vary where the right answer sits
        const options = [...wrong]; options.splice(answer, 0, right);
        quiz.push({ id: `${slug}-${quiz.length}`, prompt, options, answer, explanation: line.slice(2) });
      }
      continue;
    }
    if (line.startsWith("## ")) { flush(); blocks.push({ h: 2, t: line.slice(3) }); }
    else if (/^(-|\d+\.) /.test(line)) list.push(line.replace(/^(-|\d+\.) /, ""));
    else if (line.startsWith("|")) table.push(line.replace(/^\||\|$/g, "").split("|").map((c) => c.trim()));
    else { flush(); if (line.trim()) blocks.push({ p: line.trim() }); }
  }
  flush();
  return { blocks, quiz };
}

for (const file of readdirSync(new URL(`content/${COURSE}/`, root)).sort()) {
  const [head, ...lessons] = read(`content/${COURSE}/${file}`).split(/^@@ /m);
  const part = head.replace(/^#\s*/, "").trim();
  for (const text of lessons) {
    const lines = text.trim().split("\n");
    const [slug, title, chapter, visualizer] = lines.shift()!.split("|").map((x) => x.trim());
    const { blocks, quiz } = parse(slug, lines);
    if (chapter !== "-") blocks.push({ link: `https://pages.cs.wisc.edu/~remzi/OSTEP/${chapter}.pdf`, t: "Read this topic in depth in the free book Operating Systems: Three Easy Pieces" });
    notes[slug] = { blocks, quiz };
    written.add(slug);
    const summary = String(blocks.find((b) => typeof b.p === "string" && (b.p as string).length > 40)?.p ?? title).replace(/\*\*|`/g, "");
    rows.push({ slug, title, part, summary, minutes: Math.max(4, Math.round(JSON.stringify(blocks).split(/\s+/).length / 120)), ...(visualizer && { visualizer }) });
  }
}
// lessons that did not come from these files are kept, after the new ones
index[COURSE] = [...rows, ...index[COURSE].filter((r: { slug: string }) => !written.has(r.slug))];
writeFileSync(new URL(`lib/data/notes/${COURSE}.json`, root), JSON.stringify(notes, null, 1));
writeFileSync(new URL("lib/data/notes-index.json", root), JSON.stringify(index, null, 1));
console.log(`${rows.length} lessons, ${rows.reduce((s, r) => s + notes[r.slug as string].quiz.length, 0)} quiz questions`);

// longer theory added under the first, short lessons: one file per lesson slug
const depth: Record<string, Block[]> = {};
for (const file of readdirSync(new URL(`content/${COURSE}-depth/`, root)).sort())
  depth[file.replace(/\.md$/, "")] = parse(file, read(`content/${COURSE}-depth/${file}`).trim().split("\n")).blocks;
writeFileSync(new URL("lib/data/depth.json", root), JSON.stringify(depth, null, 1));
console.log(`${Object.keys(depth).length} lessons with in-depth theory`);
