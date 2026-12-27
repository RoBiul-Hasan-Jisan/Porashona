"use client";
import { useMemo, useState } from "react";
import { Input, Select } from "@/components/ui/primitives";
import { searchSteps } from "@/lib/utils/algorithms";
import { cn } from "@/lib/utils/cn";
import { StepControls, useStepper } from "./controls";

const data = [3, 8, 12, 17, 23, 31, 36, 42, 55, 61, 78, 90];
export function SearchingVisualizer() {
  const [mode, setMode] = useState<"linear" | "binary">("binary"), [target, setTarget] = useState("42");
  const steps = useMemo(() => searchSteps(mode, data, Number(target)), [mode, target]);
  const s = useStepper(steps.length, 800), step = steps[s.index];
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <Select label="Method" value={mode} onChange={(v) => { setMode(v as "linear" | "binary"); s.reset(); }} options={[["binary", "Binary search"], ["linear", "Linear search"]]} />
        <label className="flex flex-col gap-1 text-xs font-medium text-muted">Target<Input type="number" value={target} onChange={(e) => { setTarget(e.target.value); s.reset(); }} className="w-24 text-fg" /></label>
      </div>
      <div className="grid grid-cols-6 gap-1 sm:grid-cols-12">
        {data.map((v, i) => <div key={v} className={cn("rounded-md border py-2 text-center text-sm tabular-nums", i === step.mid ? (step.found ? "border-ok bg-ok/15" : "border-warn bg-warn/15") : "border-border", (i < step.lo || i > step.hi) && i !== step.mid && "opacity-30")}>{v}</div>)}
      </div>
      <p aria-live="polite" className="text-sm">{step.note}</p>
      <StepControls s={s} length={steps.length} />
    </div>
  );
}
