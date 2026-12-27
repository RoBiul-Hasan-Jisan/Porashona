"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/primitives";
import { safeSequence } from "@/lib/utils/os";

const P = ["P1", "P2", "P3"], R = ["R1", "R2", "R3"];
/** Single-instance resources: owner[r] holds resource r; wants[p] is the resource p is waiting for. */
export function DeadlockVisualizer() {
  const [owner, setOwner] = useState([0, 1, 2]), [wants, setWants] = useState([1, 2, 0]);
  const allocation = P.map((_, p) => R.map((_, r) => (owner[r] === p ? 1 : 0)));
  const request = P.map((_, p) => R.map((_, r) => (wants[p] === r && owner[r] !== p ? 1 : 0)));
  const available = R.map((_, r) => (owner[r] === -1 ? 1 : 0));
  const { safe, order, blocked } = safeSequence(available, allocation, request);
  const px = (i: number) => 60 + i * 140;
  const edge = (key: string, x1: number, y1: number, x2: number, y2: number, hot: boolean, dashed = false) => <line key={key} x1={x1} y1={y1} x2={x2} y2={y2} stroke={hot ? "var(--bad)" : "var(--primary)"} strokeWidth={2} strokeDasharray={dashed ? "6 4" : undefined} markerEnd="url(#arrow)" />;
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex gap-2">{R.map((r, i) => <Select key={r} className="flex-1" label={`${r} held by`} value={String(owner[i])} onChange={(v) => setOwner(owner.map((o, j) => (j === i ? Number(v) : o)))} options={[["-1", "free"], ...P.map((p, j) => [String(j), p] as [string, string])]} />)}</div>
        <div className="flex gap-2">{P.map((p, i) => <Select key={p} className="flex-1" label={`${p} requests`} value={String(wants[i])} onChange={(v) => setWants(wants.map((w, j) => (j === i ? Number(v) : w)))} options={[["-1", "none"], ...R.map((r, j) => [String(j), r] as [string, string])]} />)}</div>
      </div>
      <svg viewBox="0 0 400 200" className="w-full max-w-lg" role="img" aria-label={safe ? "No deadlock" : "Deadlock"}>
        <defs><marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="context-stroke" /></marker></defs>
        {owner.map((p, r) => p >= 0 && edge(`h${r}`, px(r), 142, px(p), 58, blocked.includes(p)))}
        {wants.map((r, p) => r >= 0 && owner[r] !== p && edge(`w${p}`, px(p) + 14, 56, px(r) + 14, 141, blocked.includes(p), true))}
        {P.map((p, i) => <g key={p}><circle cx={px(i)} cy={35} r={22} fill={blocked.includes(i) ? "var(--bad)" : "var(--surface-2)"} stroke="var(--border)" /><text x={px(i)} y={40} textAnchor="middle" fontSize={14} fill={blocked.includes(i) ? "#fff" : "var(--fg)"}>{p}</text></g>)}
        {R.map((r, i) => <g key={r}><rect x={px(i) - 22} y={143} width={44} height={40} rx={6} fill="var(--surface-2)" stroke="var(--border)" /><text x={px(i)} y={168} textAnchor="middle" fontSize={14} fill="var(--fg)">{r}</text></g>)}
      </svg>
      <p className="text-xs text-muted">Solid arrow: resource is assigned to the process. Dashed arrow: process is waiting for the resource.</p>
      <p aria-live="polite" className={safe ? "text-sm text-ok" : "text-sm font-medium text-bad"}>{safe ? `No deadlock. One order in which everyone can finish: ${order.map((i) => P[i]).join(" → ")}.` : `Deadlock: ${blocked.map((i) => P[i]).join(", ")} can never proceed.`}</p>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="outline" onClick={() => { setOwner([0, 1, 2]); setWants([1, 2, 0]); }}>Load circular wait</Button>
        <Button size="sm" variant="outline" onClick={() => { setOwner([0, 1, -1]); setWants([1, 2, -1]); }}>Prevent: order R1 &lt; R2 &lt; R3</Button>
      </div>
      <div className="space-y-1 text-sm text-muted">
        <p><b className="text-fg">Prevention</b> removes a necessary condition. With ordered requests, P3 must ask for R1 before R3, so the circle cannot close.</p>
        <p><b className="text-fg">Avoidance</b> knows each process&apos;s maximum need in advance and grants a request only if a safe order still exists (Banker&apos;s algorithm).</p>
      </div>
    </div>
  );
}
