import { Fragment, type ReactNode } from "react";
import { CodeTabs } from "./code-tabs";
import type { QuizQuestion } from "@/lib/types";

export type Block = { h?: number; t?: string; p?: string; list?: string[]; rows?: string[][]; code?: string; lang?: string; link?: string };
export interface NotesData { blocks: Block[]; quiz: QuizQuestion[]; bn?: { blocks: Block[]; quiz: QuizQuestion[]; partial?: boolean } }

export const headingsOf = (blocks: Block[]): [string, string][] => blocks.flatMap((b, i) => (b.h === 2 ? [[`n${i}`, b.t!] as [string, string]] : []));

const inline = (text: string): ReactNode => text.split(/(\*\*[^*]+\*\*|`[^`]+`)/).map((part, i) =>
  part.startsWith("**") && part.endsWith("**") ? <strong key={i} className="font-extrabold">{part.slice(2, -2)}</strong>
  : part.startsWith("`") && part.endsWith("`") && part.length > 2 ? <code key={i} className="rounded-md bg-accent-soft px-1.5 py-0.5 text-[0.9em] text-primary">{part.slice(1, -1)}</code>
  : <Fragment key={i}>{part}</Fragment>);

/** "Name: detail" list items get a bold name. */
const item = (x: string) => {
  const m = /^([^:`*()]{2,28}): (.+)$/.exec(x);
  return m ? <><strong className="font-extrabold">{m[1]}:</strong> {inline(m[2])}</> : inline(x);
};

/** A short "A → B → C" line is drawn as a flow diagram. */
const flowOf = (text: string) => {
  const parts = text.split("→").map((x) => x.trim());
  return parts.length > 2 && parts.every((x) => x && x.length <= 32) ? parts : null;
};

const short = (b?: Block) => !!b?.p && b.p.length <= 30 && !b.p.includes("→");

function render(blocks: Block[], key: string) {
  const out: ReactNode[] = [];
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i], k = `${key}-${i}`;
    if (b.code !== undefined) {
      // neighbouring examples in different languages share one tabbed box
      const group = [{ lang: b.lang || "code", code: b.code }];
      while (b.lang && blocks[i + 1]?.code !== undefined && blocks[i + 1].lang && !group.some((g) => g.lang === blocks[i + 1].lang)) { i++; group.push({ lang: blocks[i].lang!, code: blocks[i].code! }); }
      out.push(<CodeTabs key={k} items={group} />);
    } else if (b.link) {
      out.push(<p key={k} className="rounded-2xl bg-accent-soft p-4 text-sm"><a href={b.link} target="_blank" rel="noreferrer" className="font-bold text-primary underline">{b.t}</a></p>);
    } else if (short(b) && short(blocks[i + 1]) && short(blocks[i + 2])) {
      // a run of tiny lines (labels from a diagram) reads better as chips than as separate paragraphs
      const run = [b.p!];
      while (short(blocks[i + 1])) run.push(blocks[++i].p!);
      out.push(<div key={k} className="flex flex-wrap gap-2 rounded-2xl bg-surface-2 p-3">{run.map((x, n) => <span key={n} className="rounded-xl border border-border bg-surface px-3 py-1.5 text-sm font-semibold">{inline(x)}</span>)}</div>);
    } else if (b.h) out.push(<h3 key={k} className="pt-2 text-lg">{b.t}</h3>);
    else if (b.list) out.push(<ul key={k} className="space-y-2">{b.list.map((x, n) => <li key={n} className="relative pl-5 before:absolute before:top-[0.6em] before:left-0 before:size-2 before:rounded-full before:bg-primary">{item(x)}</li>)}</ul>);
    else if (b.rows) out.push(<div key={k} tabIndex={0} className="overflow-x-auto rounded-2xl border border-border"><table className="w-full text-left text-sm">
      <thead className="bg-accent-soft"><tr>{b.rows[0].map((c, n) => <th key={n} className="px-4 py-2.5">{inline(c)}</th>)}</tr></thead>
      <tbody>{b.rows.slice(1).map((r, n) => <tr key={n} className="border-t border-border even:bg-surface-2/60">{r.map((c, m) => <td key={m} className="px-4 py-2.5 align-top">{inline(c)}</td>)}</tr>)}</tbody></table></div>);
    else if (b.p) {
      const flow = flowOf(b.p);
      out.push(flow
        ? <ol key={k} className="flex flex-wrap items-center gap-2">{flow.map((x, n) => <li key={n} className="flex items-center gap-2">{n > 0 && <span aria-hidden className="text-primary">→</span>}<span className="rounded-xl border border-primary/40 bg-accent-soft px-3 py-2 text-sm font-bold">{x}</span></li>)}</ol>
        : <p key={k}>{inline(b.p)}</p>);
    }
  }
  return out;
}

/** Splits blocks before every block that matches. */
const splitAt = (blocks: Block[], starts: (b: Block) => boolean) =>
  blocks.reduce<Block[][]>((all, b) => { if (starts(b) || !all.length) all.push([]); all[all.length - 1].push(b); return all; }, []);

/** A heading with a little text or a short list fits in a tile. */
const compact = (g: Block[]) => !!g[0].h && g.length > 1 && g.slice(1).every((b) => b.p || b.list) && JSON.stringify(g).length < 420;
const tone = (title = "") => /অসুবিধা|দুর্বলতা|ভুল|disadvantage|^cons\b|limitation|mistake|weakness|avoid|pitfall/i.test(title) ? "border-bad/40 bg-bad/8"
  : /সুবিধা|advantage|^pros\b|strength|benefit|best practice/i.test(title) ? "border-ok/40 bg-ok/8" : "border-border bg-bg";

function Body({ blocks, id }: { blocks: Block[]; id: string }) {
  const groups = splitAt(blocks, (b) => !!b.h), out: ReactNode[] = [];
  for (let i = 0; i < groups.length; i++) {
    let end = i; while (end < groups.length && compact(groups[end])) end++;
    if (end - i > 1) {
      out.push(<div key={i} className="grid gap-3 sm:grid-cols-2">{groups.slice(i, end).map((g, n) =>
        <div key={n} className={`space-y-2 rounded-2xl border p-4 text-sm ${tone(g[0].t)}`}><h3 className="text-base">{g[0].t}</h3>{render(g.slice(1), `${id}-${i}-${n}`)}</div>)}</div>);
      i = end - 1;
    } else out.push(<Fragment key={i}>{render(groups[i], `${id}-${i}`)}</Fragment>);
  }
  return <div className="space-y-4">{out}</div>;
}

export function Notes({ blocks }: { blocks: Block[] }) {
  let at = 0, number = 0;
  return (
    <div className="space-y-5 leading-relaxed break-words">
      {splitAt(blocks, (b) => b.h === 2).map((section) => {
        const start = at, title = section[0].h === 2 ? section[0].t! : null;
        at += section.length;
        return (
          <section key={start} id={title ? `n${start}` : undefined} className="scroll-mt-20 rounded-3xl border border-border bg-surface p-5 shadow-sm sm:p-7">
            {title && <h2 className="mb-4 flex items-center gap-3 text-xl sm:text-2xl">
              <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary text-base text-primary-fg">{++number}</span><span className="min-w-0">{title.replace(/^\d+[.)]\s*/, "")}</span></h2>}
            <Body blocks={title ? section.slice(1) : section} id={`s${start}`} />
          </section>);
      })}
    </div>
  );
}
