"use client";
import { CheckCircle2, ChevronDown, Circle } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { SyllabusModule } from "@/components/courses/syllabus";
import { L } from "@/components/shared/language";
import { ProgressBar } from "@/components/ui/primitives";
import { useProgress } from "@/lib/hooks/useProgress";
import { cn } from "@/lib/utils/cn";

export function LessonSidebar({ course, title, modules, current }: { course: string; title: string; modules: SyllabusModule[]; current: string }) {
  const { progress } = useProgress(), [open, setOpen] = useState(false);
  const all = modules.flatMap((m) => m.lessons), done = all.filter((l) => progress.completed[`${course}/${l.slug}`]).length;
  return (
    <aside className="thin-scroll rounded-3xl border border-border bg-surface p-3 lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:self-start lg:overflow-x-hidden lg:overflow-y-auto">
      <Link href={`/courses/${course}`} className="block px-2 pt-1 font-extrabold hover:text-primary">{title}</Link>
      <div className="my-3 px-2"><ProgressBar label="Course progress" value={(done / all.length) * 100} /><p className="mt-1 text-xs text-muted">{done}/{all.length} <L en="completed" bn="শেষ" /></p></div>
      <button type="button" className="flex w-full items-center justify-between rounded-lg border border-border bg-surface px-3 py-2 text-sm lg:hidden" aria-expanded={open} onClick={() => setOpen(!open)}><L en="Course lessons" bn="পাঠের তালিকা" /><ChevronDown className={cn("size-4", open && "rotate-180")} /></button>
      <nav aria-label="Lessons" className={cn("mt-2 space-y-4", !open && "hidden lg:block")}>
        {modules.map((m) => <div key={m.title}><p className="px-2 text-xs font-medium text-muted uppercase"><L en={m.title} bn={m.titleBn ?? m.title} /></p><ul>{m.lessons.map((l) => (
          <li key={l.slug}><Link href={`/learn/${course}/${l.slug}`} aria-current={l.slug === current ? "page" : undefined} onClick={() => setOpen(false)} className={cn("flex items-start gap-2 rounded-xl px-2 py-1.5 text-sm hover:bg-surface-2", l.slug === current && "bg-primary font-bold text-primary-fg hover:bg-primary")}>
            {progress.completed[`${course}/${l.slug}`] ? <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-ok" /> : <Circle className={cn("mt-0.5 size-4 shrink-0", l.slug === current ? "text-primary-fg" : "text-muted")} />}<span className="flex-1"><L en={l.title} bn={l.titleBn ?? l.title} /></span></Link></li>
        ))}</ul></div>)}
      </nav>
    </aside>
  );
}
