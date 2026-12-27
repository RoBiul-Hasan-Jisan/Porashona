"use client";
import { Lock } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, ProgressBar } from "@/components/ui/primitives";
import { useProgress } from "@/lib/hooks/useProgress";

export interface SyllabusModule { title: string; lessons: { slug: string; title: string; minutes: number; locked?: boolean }[] }
export function Syllabus({ course, modules }: { course: string; modules: SyllabusModule[] }) {
  const { progress } = useProgress();
  const all = modules.flatMap((m) => m.lessons), done = all.filter((l) => progress.completed[`${course}/${l.slug}`]).length;
  const next = all.find((l) => !progress.completed[`${course}/${l.slug}`]) ?? all[0];
  return (
    <div className="space-y-5">
      <Card className="flex flex-wrap items-center gap-4 p-4">
        <div className="min-w-48 flex-1"><p className="mb-2 text-sm">{done} of {all.length} lessons completed</p><ProgressBar label="Course progress" value={(done / all.length) * 100} /></div>
        <Button asChild><Link href={`/learn/${course}/${next.slug}`}>{done === 0 ? "Start Learning" : done === all.length ? "Review course" : "Continue"}</Link></Button>
      </Card>
      {modules.map((m, i) => { const finished = m.lessons.filter((l) => progress.completed[`${course}/${l.slug}`]).length; return (
        <Card key={m.title} className="overflow-hidden">
          <div className="flex items-center gap-3 bg-accent-soft px-4 py-3"><span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-2xl bg-primary font-extrabold text-primary-fg">{i + 1}</span>
            <div><h3 className="font-extrabold">{m.title}</h3><p className="text-xs text-muted">{finished}/{m.lessons.length} done · {m.lessons.reduce((n, l) => n + l.minutes, 0)} min</p></div></div>
          <ol className="grid gap-1 p-2">{m.lessons.map((l, n) => { const ok = !!progress.completed[`${course}/${l.slug}`]; return (
            <li key={l.slug}><Link href={`/learn/${course}/${l.slug}`} className="flex items-center gap-3 rounded-2xl px-2 py-2 text-sm hover:bg-surface-2">
              <span aria-hidden className={`grid size-8 shrink-0 place-items-center rounded-full border-2 text-xs font-extrabold ${ok ? "border-ok bg-ok/15 text-ok" : "border-border text-muted"}`}>{ok ? "✓" : n + 1}</span>
              <span className="flex-1 font-bold">{l.title}<span className="sr-only">{ok ? " (completed)" : ""}</span></span>{l.locked && <span className="inline-flex items-center gap-1 rounded-full bg-warn/15 px-2 py-0.5 text-xs font-bold text-warn"><Lock aria-hidden className="size-3" />Pro</span>}<span className="text-xs text-muted">{l.minutes} min</span></Link></li>); })}</ol>
        </Card>
      ); })}
    </div>
  );
}
