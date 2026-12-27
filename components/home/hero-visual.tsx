"use client";
import { useEffect, useMemo } from "react";
import { StepControls, useStepper } from "@/components/visualizers/controls";
import { sortSteps } from "@/lib/utils/algorithms";
import { cn } from "@/lib/utils/cn";

const input = [42, 17, 58, 8, 33, 25];
export function HeroVisual() {
  const steps = useMemo(() => sortSteps("bubble", input), []);
  const s = useStepper(steps.length, 650), step = steps[s.index];
  useEffect(() => { if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) s.toggle(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const lines = ["for end in range(n - 1, 0, -1):", "  for j in range(end):", "    if a[j] > a[j+1]:", "      a[j], a[j+1] = a[j+1], a[j]"];
  const line = step.kind === "compare" ? 2 : step.kind === "swap" ? 3 : step.kind === "start" ? 0 : -1;
  return (
    <div className="rounded-2xl border border-border bg-surface p-4 shadow-xl shadow-black/5">
      <p className="mb-2 text-xs font-medium text-muted">bubble_sort.py · running step by step</p>
      <pre className="overflow-x-auto rounded-lg bg-ink p-3 text-xs leading-6 text-ink-fg">{lines.map((l, i) => <div key={l} className={cn("rounded px-1", i === line && "bg-primary/35")}>{l}</div>)}</pre>
      <div className="my-3 flex h-32 items-end gap-2" aria-label={step.array.join(", ")}>
        {step.array.map((v, i) => <div key={i} className="flex h-full flex-1 flex-col justify-end text-center text-xs">{v}<div className={cn("rounded-t transition-all", step.active.includes(i) ? "bg-warn" : step.sorted.includes(i) ? "bg-ok" : "bg-primary/55")} style={{ height: `${(v / 58) * 80}%` }} /></div>)}
      </div>
      <p className="mb-3 min-h-10 text-sm">{step.note}</p>
      <StepControls s={s} length={steps.length} />
    </div>
  );
}
