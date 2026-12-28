"use client";
import Link from "next/link";
import { L } from "@/components/shared/language";
import { Button } from "@/components/ui/button";
import { Card, ProgressBar } from "@/components/ui/primitives";
import { useProgress } from "@/lib/hooks/useProgress";

export interface SyllabusModule { title: string; titleBn?: string; lessons: { slug: string; title: string; titleBn?: string; minutes: number }[] }
export function Syllabus({ course, modules }: { course: string; modules: SyllabusModule[] }) {
  const { progress } = useProgress();
  const all = modules.flatMap((m) => m.lessons), done = all.filter((l) => progress.completed[`${course}/${l.slug}`]).length;
  const next = all.find((l) => !progress.completed[`${course}/${l.slug}`]) ?? all[0];
  return (
    <div className="space-y-5">
      <Card className="flex flex-wrap items-center gap-4 p-4">
        <div className="min-w-48 flex-1"><p className="mb-2 text-sm"><L en={`${done} of ${all.length} lessons completed`} bn={`${all.length}টির মধ্যে ${done}টি পাঠ শেষ`} /></p><ProgressBar label="Course progress" value={(done / all.length) * 100} /></div>
        <Button asChild><Link href={`/learn/${course}/${next.slug}`}>{done === 0 ? <L en="Start Learning" bn="পড়া শুরু করুন" /> : done === all.length ? <L en="Review course" bn="আবার পড়ুন" /> : <L en="Continue" bn="চালিয়ে যান" />}</Link></Button>
      </Card>
      {modules.map((m, i) => { const finished = m.lessons.filter((l) => progress.completed[`${course}/${l.slug}`]).length; return (
        <Card key={m.title} className="overflow-hidden">
          <div className="flex items-center gap-3 bg-accent-soft px-4 py-3"><span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-2xl bg-primary font-extrabold text-primary-fg">{i + 1}</span>
            <div><h3 className="font-extrabold"><L en={m.title} bn={m.titleBn ?? m.title} /></h3><p className="text-xs text-muted">{finished}/{m.lessons.length} <L en="done" bn="শেষ" /> · {m.lessons.reduce((n, l) => n + l.minutes, 0)} <L en="min" bn="মিনিট" /></p></div></div>
          <ol className="grid gap-1 p-2">{m.lessons.map((l, n) => { const ok = !!progress.completed[`${course}/${l.slug}`]; return (
            <li key={l.slug}><Link href={`/learn/${course}/${l.slug}`} className="flex items-center gap-3 rounded-2xl px-2 py-2 text-sm hover:bg-surface-2">
              <span aria-hidden className={`grid size-8 shrink-0 place-items-center rounded-full border-2 text-xs font-extrabold ${ok ? "border-ok bg-ok/15 text-ok" : "border-border text-muted"}`}>{ok ? "✓" : n + 1}</span>
              <span className="flex-1 font-bold"><L en={l.title} bn={l.titleBn ?? l.title} /><span className="sr-only">{ok ? " (completed)" : ""}</span></span><span className="text-xs text-muted">{l.minutes} <L en="min" bn="মিনিট" /></span></Link></li>); })}</ol>
        </Card>
      ); })}
    </div>
  );
}
