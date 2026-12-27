"use client";
import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { field, Select } from "@/components/ui/primitives";
import { schedule, type Policy, type Proc } from "@/lib/utils/os";

const policies: [Policy, string][] = [["FCFS", "First come, first served"], ["SJF", "Shortest job first"], ["SRTF", "Shortest remaining time"], ["Priority", "Priority (lower = first)"], ["RR", "Round Robin"]];
const colors = ["#6366f1", "#0d9488", "#d97706", "#db2777", "#2563eb", "#65a30d", "#9333ea", "#dc2626"];
const initial: Proc[] = [{ id: "P1", arrival: 0, burst: 7, priority: 2 }, { id: "P2", arrival: 2, burst: 4, priority: 1 }, { id: "P3", arrival: 4, burst: 1, priority: 4 }, { id: "P4", arrival: 5, burst: 4, priority: 3 }];

export function SchedulingSimulator() {
  const [procs, setProcs] = useState(initial), [policy, setPolicy] = useState<Policy>("FCFS"), [quantum, setQuantum] = useState(2), [run, setRun] = useState({ procs: initial, policy: "FCFS" as Policy, quantum: 2 }), [compare, setCompare] = useState(false), [error, setError] = useState("");
  const result = schedule(run.procs, run.policy, run.quantum), end = result.slices.at(-1)?.end ?? 1;
  const color = (id: string) => colors[run.procs.findIndex((p) => p.id === id) % colors.length];
  const edit = (i: number, key: "arrival" | "burst" | "priority", value: string) => setProcs(procs.map((p, j) => (j === i ? { ...p, [key]: Number(value) } : p)));
  const simulate = () => {
    if (!procs.length) return setError("Add at least one process.");
    if (procs.some((p) => !Number.isInteger(p.arrival) || !Number.isInteger(p.burst) || p.arrival < 0 || p.arrival > 100 || p.burst < 1 || p.burst > 100)) return setError("Use whole numbers: arrival 0–100, burst 1–100.");
    setError(""); setRun({ procs, policy, quantum: Math.max(1, quantum) });
  };
  const stale = JSON.stringify(run) !== JSON.stringify({ procs, policy, quantum: Math.max(1, quantum) });
  return (
    <div className="space-y-5">
      <div className="overflow-x-auto"><table className="w-full text-sm"><thead className="text-left text-xs text-muted"><tr><th>Process</th><th>Arrival</th><th>Burst</th><th>Priority</th><th /></tr></thead><tbody>
        {procs.map((p, i) => <tr key={p.id}><td className="py-1 font-medium">{p.id}</td>
          {(["arrival", "burst", "priority"] as const).map((k) => <td key={k}><input type="number" min={k === "burst" ? 1 : 0} aria-label={`${p.id} ${k}`} value={p[k]} onChange={(e) => edit(i, k, e.target.value)} className={`${field} w-16 sm:w-24`} /></td>)}
          <td><Button size="icon" variant="ghost" aria-label={`Remove ${p.id}`} onClick={() => setProcs(procs.filter((_, j) => j !== i))}><Trash2 /></Button></td></tr>)}
      </tbody></table></div>
      <div className="flex flex-wrap items-end gap-3">
        <Button variant="outline" disabled={procs.length >= 8} onClick={() => setProcs([...procs, { id: `P${Math.max(0, ...procs.map((p) => Number(p.id.slice(1)))) + 1}`, arrival: 0, burst: 3, priority: 1 }])}><Plus />Add process</Button>
        <Select label="Algorithm" value={policy} onChange={(v) => setPolicy(v as Policy)} options={policies} />
        {(policy === "RR" || compare) && <label className="flex flex-col gap-1 text-xs font-medium text-muted">Quantum<input type="number" min={1} value={quantum} onChange={(e) => setQuantum(Number(e.target.value))} className={`${field} w-20 text-fg`} /></label>}
        <Button onClick={simulate}>Run simulation</Button>
      </div>
      {error && <p role="alert" className="text-sm text-bad">{error}</p>}
      {stale && !error && <p className="text-sm text-warn">Inputs changed. Run the simulation to update the results.</p>}
      <div>
        <p className="mb-1 text-sm font-medium">Gantt chart: {run.policy}</p>
        <div className="overflow-x-auto pb-1"><div className="flex min-w-full" style={{ width: Math.max(280, end * 26) }}>
          {result.slices.map((s) => <div key={s.start} style={{ flex: s.end - s.start }} className="min-w-0">
            <div className="grid h-11 place-items-center border-r border-surface text-xs font-semibold text-white" style={{ background: s.id ? color(s.id) : "var(--muted)" }}>{s.id ?? "idle"}</div>
            <div className="flex justify-between text-[10px] text-muted"><span>{s.start}</span>{s.end === end && <span>{end}</span>}</div>
          </div>)}
        </div></div>
      </div>
      <div className="overflow-x-auto"><table className="w-full text-sm tabular-nums"><thead className="text-left text-xs text-muted"><tr><th>Process</th><th>Completion</th><th>Turnaround</th><th>Waiting</th><th>Response</th></tr></thead>
        <tbody>{result.rows.map((r) => <tr key={r.id} className="border-t border-border"><td className="py-1.5">{r.id}</td><td>{r.completion}</td><td>{r.turnaround}</td><td>{r.waiting}</td><td>{r.response}</td></tr>)}</tbody></table></div>
      <p className="text-sm">Average waiting <b>{result.avgWaiting.toFixed(2)}</b> · average turnaround <b>{result.avgTurnaround.toFixed(2)}</b></p>
      <Button variant="soft" size="sm" onClick={() => setCompare(!compare)} aria-expanded={compare}>{compare ? "Hide comparison" : "Compare all algorithms"}</Button>
      {compare && <table className="w-full text-sm tabular-nums"><thead className="text-left text-xs text-muted"><tr><th>Algorithm</th><th>Avg waiting</th><th>Avg turnaround</th></tr></thead><tbody>
        {policies.map(([id, name]) => { const r = schedule(run.procs, id, run.quantum); return <tr key={id} className="border-t border-border"><td className="py-1.5">{name}{id === "RR" && ` (q=${run.quantum})`}</td><td>{r.avgWaiting.toFixed(2)}</td><td>{r.avgTurnaround.toFixed(2)}</td></tr>; })}
      </tbody></table>}
    </div>
  );
}
