// npm run content : turns content/operating-systems/*.md into the lesson data the site reads.
// Format: "# Module", "@@ slug | title | OSTEP chapter files, comma separated (- for none) | visualizer", "## heading", "- list", "| table |",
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

const bn = JSON.parse(read(`content/${COURSE}-bn/titles.json`)) as { parts: Record<string, string>; lessons: Record<string, string> };
const bnText: Record<string, string[]> = {};
for (const file of readdirSync(new URL(`content/${COURSE}-bn/`, root)).filter((f) => f.endsWith(".md"))) {
  for (const text of read(`content/${COURSE}-bn/${file}`).split(/^@@ /m).slice(1)) {
    const [slug, ...lines] = text.trim().split("\n");
    bnText[slug.trim()] = lines;
  }
}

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
    // a Bangla summary written in the English file is shown in Bangla mode only
    const at = blocks.findIndex((b) => b.h === 2 && b.t === "মূল ধারণা");
    let end = at + 1;
    while (at >= 0 && end < blocks.length && !blocks[end].h) end++;
    const summaryBn = at >= 0 ? blocks.splice(at, end - at) : [];
    for (const c of chapter === "-" ? [] : chapter.split(","))
      blocks.push({ link: `https://pages.cs.wisc.edu/~remzi/OSTEP/${c}.pdf`, t: `Free book, Operating Systems: Three Easy Pieces, chapter “${c.replace(/-/g, " ")}”` });
    const link = blocks.filter((b) => b.link).map((b) => ({ link: b.link, t: String(b.t).replace("Free book", "বিনামূল্যের বই").replace("chapter", "অধ্যায়") }));
    const translated = bnText[slug] && parse(slug, bnText[slug]);
    if (translated && translated.quiz.length !== quiz.length) throw new Error(`${slug}: Bangla quiz has ${translated.quiz.length} questions, English has ${quiz.length}`);
    notes[slug] = { blocks, quiz, ...(translated ? { bn: { blocks: [...translated.blocks, ...link], quiz: translated.quiz } }
      : summaryBn.length > 0 && { bn: { blocks: [...summaryBn, ...blocks], quiz, partial: true } }) };
    written.add(slug);
    const summary = String(blocks.find((b) => typeof b.p === "string" && (b.p as string).length > 40)?.p ?? title).replace(/\*\*|`/g, "");
    rows.push({ slug, title, part, titleBn: bn.lessons[slug], partBn: bn.parts[part], summary, minutes: Math.max(4, Math.round(JSON.stringify(blocks).split(/\s+/).length / 120)), ...(visualizer && { visualizer }) });
  }
}
// these files are the whole course: anything else is dropped
index[COURSE] = rows;
for (const slug of Object.keys(notes)) if (!written.has(slug)) delete notes[slug];
writeFileSync(new URL(`lib/data/notes/${COURSE}.json`, root), JSON.stringify(notes, null, 1));
writeFileSync(new URL("lib/data/notes-index.json", root), JSON.stringify(index, null, 1));
console.log(`${rows.length} lessons, ${rows.reduce((s, r) => s + notes[r.slug as string].quiz.length, 0)} quiz questions`);
