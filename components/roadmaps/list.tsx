"use client";
import { Check } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Badge, Card, ProgressBar } from "@/components/ui/primitives";
import { roadmaps } from "@/lib/data/roadmaps";
import { useProgress } from "@/lib/hooks/useProgress";
import type { RoadmapStep, StudentProgress } from "@/lib/types";
import { cn } from "@/lib/utils/cn";

/** A step with listed lessons completes itself; other steps are ticked by hand. */
const isDone = (slug: string, s: RoadmapStep, p: StudentProgress) => p.roadmapSteps.includes(`${slug}/${s.id}`) || (!!s.lessons?.length && s.lessons.every((l) => p.completed[`${s.course}/${l}`]));
export function RoadmapList() {
  const [active, setActive] = useState(roadmaps[0].slug), { progress, toggleStep } = useProgress();
  const map = roadmaps.find((r) => r.slug === active)!, done = map.steps.filter((s) => isDone(map.slug, s, progress)).length;
  return (
    <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
      <div role="tablist" aria-label="Roadmaps" className="flex flex-wrap gap-2 lg:flex-col">
        {roadmaps.map((r) => <button key={r.slug} role="tab" aria-selected={r.slug === active} onClick={() => setActive(r.slug)} className={cn("cursor-pointer rounded-lg border border-border px-3 py-2 text-left text-sm", r.slug === active ? "border-primary bg-accent-soft font-medium text-primary" : "bg-surface")}>{r.title}</button>)}
      </div>
      <div role="tabpanel">
        <h2 className="text-2xl font-semibold">{map.title}</h2><p className="text-muted">{map.summary}</p>
        <p className="mt-2 text-sm">Prerequisites: {map.prerequisites.join(", ")} · About {map.steps.reduce((s, x) => s + x.hours, 0)} hours</p>
        <div className="my-4"><p className="mb-1 text-sm">{done} of {map.steps.length} steps complete</p><ProgressBar label="Roadmap progress" value={(done / map.steps.length) * 100} /></div>
        <ol>{map.steps.map((s, i) => { const ok = isDone(map.slug, s, progress), id = `${map.slug}/${s.id}`; return (
          <li key={s.id} className="relative flex gap-4 pb-4">
            {i < map.steps.length - 1 && <span aria-hidden className={cn("absolute top-9 bottom-0 left-[17px] w-0.5", ok ? "bg-primary" : "bg-border")} />}
            <span className={cn("z-10 grid size-9 shrink-0 place-items-center rounded-full border-2 text-sm font-semibold", ok ? "border-primary bg-primary text-primary-fg" : "border-border bg-surface")}>{ok ? <Check className="size-4" /> : i + 1}</span>
            <Card className="min-w-0 flex-1 p-4"><div className="flex flex-wrap items-center gap-2"><h3 className="font-semibold">{s.title}</h3><Badge>{s.hours} h</Badge></div><p className="text-sm text-muted">{s.detail}</p>
              <div className="mt-2 flex flex-wrap items-center gap-4 text-sm">{s.course && <Link className="text-primary underline" href={`/courses/${s.course}`}>Open course</Link>}
                <label className="flex items-center gap-2"><input type="checkbox" checked={ok} disabled={ok && !progress.roadmapSteps.includes(id)} onChange={() => toggleStep(id)} />{ok && !progress.roadmapSteps.includes(id) ? "Completed through lessons" : "Mark step done"}</label></div>
            </Card>
          </li>); })}</ol>
      </div>
    </div>
  );
}
