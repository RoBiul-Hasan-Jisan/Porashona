import { AlertTriangle, ArrowDown, ArrowRight, Check, Code2, Lightbulb, Target } from "lucide-react";
import Link from "next/link";
import { Fragment, type ReactNode } from "react";

const tones = { primary: "bg-accent-soft text-primary", warn: "bg-warn/15 text-warn", ok: "bg-ok/15 text-ok", bad: "bg-bad/15 text-bad" };
/** One titled card per part of a lesson, with an icon so the parts are easy to tell apart. */
export function Panel({ id, title, icon, tone = "primary", children }: { id: string; title: ReactNode; icon: ReactNode; tone?: keyof typeof tones; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-20 rounded-3xl border border-border bg-surface p-4 shadow-sm shadow-primary/5 sm:p-6">
      <h2 className="mb-4 flex items-center gap-3 text-xl"><span aria-hidden className={`grid size-10 shrink-0 place-items-center rounded-2xl ${tones[tone]} [&>svg]:size-5`}>{icon}</span>{title}</h2>
      {children}
    </section>
  );
}

export const Objectives = ({ items }: { items: string[] }) => (
  <ul className="grid gap-3 sm:grid-cols-2">{items.map((o) => <li key={o} className="flex gap-3 rounded-2xl bg-surface-2 p-3"><Target aria-hidden className="mt-0.5 size-5 shrink-0 text-primary" />{o}</li>)}</ul>
);
export const BigIdea = ({ children }: { children: ReactNode }) => (
  <div className="flex gap-4 rounded-2xl border border-primary/30 bg-accent-soft p-4 text-lg leading-relaxed sm:p-5"><Lightbulb aria-hidden className="mt-1 size-6 shrink-0 text-primary" /><div>{children}</div></div>
);
export const Points = ({ items }: { items: string[] }) => (
  <ol className="space-y-3">{items.map((p, i) => <li key={p} className="flex gap-3"><span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-full bg-primary text-sm font-extrabold text-primary-fg">{i + 1}</span><p className="leading-relaxed">{p}</p></li>)}</ol>
);
export const Flow = ({ steps }: { steps: string[] }) => (
  <ol className="flex flex-col items-stretch gap-2 rounded-2xl bg-surface-2 p-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-center">
    {steps.map((s, i) => <Fragment key={s}>
      {i > 0 && <li aria-hidden className="self-center text-primary"><ArrowDown className="size-5 sm:hidden" /><ArrowRight className="hidden size-5 sm:block" /></li>}
      <li className="rounded-2xl border-2 border-primary/40 bg-surface px-5 py-3 text-center font-bold">{s}</li>
    </Fragment>)}
  </ol>
);
export const Mistakes = ({ items }: { items: string[] }) => (
  <ul className="space-y-2">{items.map((m) => <li key={m} className="flex gap-3 rounded-2xl bg-bad/10 p-3"><AlertTriangle aria-hidden className="mt-0.5 size-5 shrink-0 text-bad" />{m}</li>)}</ul>
);
export const Practice = ({ items }: { items: string[] }) => (
  <div className="space-y-3">
    <ul className="space-y-2">{items.map((p) => <li key={p} className="flex gap-3 rounded-2xl border border-dashed border-border p-3"><Check aria-hidden className="mt-0.5 size-5 shrink-0 text-ok" />{p}</li>)}</ul>
    <Link href="/practice" className="inline-flex items-center gap-2 rounded-full bg-accent-soft px-4 py-2 text-sm font-bold text-primary"><Code2 aria-hidden className="size-4" />Open the practice library</Link>
  </div>
);
