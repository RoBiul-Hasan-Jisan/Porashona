"use client";
import { Shuffle } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/primitives";
import { sortSteps, type SortId } from "@/lib/utils/algorithms";
import { cn } from "@/lib/utils/cn";
import { parseList, StepControls, useStepper } from "./controls";

const info: Record<SortId, [string, string, string, string]> = {
  bubble: ["Bubble sort", "O(n)", "O(n²)", "O(1)"], selection: ["Selection sort", "O(n²)", "O(n²)", "O(1)"],
  insertion: ["Insertion sort", "O(n)", "O(n²)", "O(1)"], merge: ["Merge sort", "O(n log n)", "O(n log n)", "O(n)"], quick: ["Quick sort", "O(n log n)", "O(n²)", "O(log n) average"],
};

export function SortingVisualizer({ compact = false }: { compact?: boolean }) {
  const [algo, setAlgo] = useState<SortId>("bubble"), [array, setArray] = useState([38, 12, 45, 7, 29, 51, 18, 33]), [text, setText] = useState(""), [speed, setSpeed] = useState("500"), [error, setError] = useState("");
  const steps = useMemo(() => sortSteps(algo, array), [algo, array]);
  const s = useStepper(steps.length, Number(speed));
  const step = steps[s.index], max = Math.max(...array, 1);
  const load = (a: number[]) => { setArray(a); setError(""); s.reset(); };
  return (
    <div className="space-y-4">
      {!compact && <div className="flex flex-wrap items-end gap-3">
        <Select label="Algorithm" value={algo} onChange={(v) => { setAlgo(v as SortId); s.reset(); }} options={Object.entries(info).map(([k, v]) => [k, v[0]] as [string, string])} />
        <Select label="Speed" value={speed} onChange={setSpeed} options={[["1000", "Slow"], ["500", "Normal"], ["150", "Fast"]]} />
        <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); const a = parseList(text, 16); if (a.length < 2) setError("Enter at least two whole numbers from 0 to 999."); else load(a); }}>
          <Input aria-label="Your numbers" placeholder="e.g. 5, 2, 8, 1" value={text} onChange={(e) => setText(e.target.value)} className="w-40" />
          <Button type="submit" variant="outline">Use</Button>
        </form>
        <Button variant="outline" onClick={() => load(Array.from({ length: 10 }, () => 5 + Math.floor(Math.random() * 94)))}><Shuffle />Random</Button>
      </div>}
      {error && <p role="alert" className="text-sm text-bad">{error}</p>}
      <div className="flex h-44 items-end gap-1" aria-label={`Array: ${step.array.join(", ")}`}>
        {step.array.map((v, i) => (
          <div key={i} className="flex h-full min-w-0 flex-1 flex-col justify-end text-center">
            <span className="text-[10px] tabular-nums sm:text-xs">{v}</span>
            <div className={cn("rounded-t transition-all duration-150", step.active.includes(i) ? (step.kind === "compare" ? "bg-warn" : "bg-bad") : step.sorted.includes(i) ? "bg-ok" : "bg-primary/55")} style={{ height: `${Math.max(3, (v / max) * 85)}%` }} />
          </div>
        ))}
      </div>
      <p aria-live="polite" className="min-h-10 text-sm">{step.note}</p>
      <div className="flex flex-wrap gap-x-5 text-xs text-muted">
        <span>Comparisons: <b className="text-fg">{step.comparisons}</b></span><span>{algo === "merge" ? "Writes" : "Swaps"}: <b className="text-fg">{step.moves}</b></span>
        <span className="text-warn">■ comparing</span><span className="text-bad">■ moving</span><span className="text-ok">■ in final place</span>
      </div>
      <StepControls s={s} length={steps.length} />
      {!compact && <p className="text-sm text-muted">{info[algo][0]}: best {info[algo][1]}, worst {info[algo][2]}, extra space {info[algo][3]}.</p>}
    </div>
  );
}
