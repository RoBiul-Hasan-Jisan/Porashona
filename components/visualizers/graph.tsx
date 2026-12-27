"use client";
import { useMemo, useState } from "react";
import { Select } from "@/components/ui/primitives";
import { traverse } from "@/lib/utils/algorithms";
import { StepControls, useStepper } from "./controls";

const pos: Record<string, [number, number]> = { A: [50, 110], B: [140, 45], C: [140, 175], D: [250, 45], E: [250, 175], F: [340, 110] };
const graph: Record<string, string[]> = { A: ["B", "C"], B: ["A", "D"], C: ["A", "E"], D: ["B", "F"], E: ["C", "F"], F: ["D", "E"] };
export function GraphVisualizer() {
  const [mode, setMode] = useState<"bfs" | "dfs">("bfs"), [start, setStart] = useState("A");
  const steps = useMemo(() => traverse(mode, graph, start), [mode, start]);
  const s = useStepper(steps.length, 900), step = steps[s.index];
  return (
    <div className="space-y-4">
      <div className="flex gap-3">
        <Select label="Traversal" value={mode} onChange={(v) => { setMode(v as "bfs" | "dfs"); s.reset(); }} options={[["bfs", "Breadth-first"], ["dfs", "Depth-first"]]} />
        <Select label="Start" value={start} onChange={(v) => { setStart(v); s.reset(); }} options={Object.keys(graph)} />
      </div>
      <svg viewBox="0 0 390 220" className="w-full max-w-xl" role="img" aria-label={`Visited ${step.visited.join(", ")}`}>
        {Object.entries(graph).flatMap(([u, vs]) => vs.filter((v) => u < v).map((v) => <line key={u + v} x1={pos[u][0]} y1={pos[u][1]} x2={pos[v][0]} y2={pos[v][1]} stroke="var(--border)" strokeWidth={3} />))}
        {Object.entries(pos).map(([id, [x, y]]) => {
          const current = step.current === id, seen = step.visited.includes(id);
          return <g key={id}><circle cx={x} cy={y} r={21} fill={current ? "var(--warn)" : seen ? "var(--primary)" : "var(--surface-2)"} stroke="var(--border)" />
            <text x={x} y={y + 5} textAnchor="middle" fontSize={15} fontWeight={600} fill={current || seen ? "var(--primary-fg)" : "var(--fg)"}>{id}</text></g>;
        })}
      </svg>
      <p aria-live="polite" className="text-sm">Visiting <b>{step.current}</b>. Order: {step.visited.join(" → ")}<br /><span className="text-muted">{mode === "bfs" ? "Queue" : "Stack (top on the right)"}: [{step.frontier.join(", ")}]</span></p>
      <StepControls s={s} length={steps.length} />
    </div>
  );
}
