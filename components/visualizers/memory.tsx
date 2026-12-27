"use client";
import { useState } from "react";
import { Input, Select } from "@/components/ui/primitives";
import { allocate, replacePages, type FitPolicy, type PagePolicy } from "@/lib/utils/os";
import { cn } from "@/lib/utils/cn";
import { parseList, StepControls, useStepper } from "./controls";

export function PagingSimulator() {
  const [text, setText] = useState("7 0 1 2 0 3 0 4 2 3 0 3 2"), [size, setSize] = useState("3"), [policy, setPolicy] = useState<PagePolicy>("FIFO");
  const refs = parseList(text, 24, 99), steps = replacePages(refs, Number(size), policy), s = useStepper(steps.length, 700), now = steps[s.index];
  const faults = steps.slice(0, s.index + 1).filter((x) => x.fault).length;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <label className="flex min-w-0 flex-1 flex-col gap-1 text-xs font-medium text-muted">Reference string<Input value={text} onChange={(e) => { setText(e.target.value); s.reset(); }} className="w-full text-fg" /></label>
        <Select label="Frames" value={size} onChange={(v) => { setSize(v); s.reset(); }} options={["1", "2", "3", "4", "5", "6"]} />
        <Select label="Policy" value={policy} onChange={(v) => { setPolicy(v as PagePolicy); s.reset(); }} options={["FIFO", "LRU", "Optimal"]} />
      </div>
      {!now ? <p className="text-sm text-muted">Enter page numbers from 0 to 99, separated by spaces.</p> : <>
        <div className="overflow-x-auto"><table className="text-center text-sm tabular-nums"><tbody>
          <tr><th className="pr-3 text-left text-xs text-muted">Page</th>{steps.map((x, i) => <td key={i} className={cn("w-8 rounded-t py-1 font-semibold", i === s.index && "bg-accent-soft")}>{x.page}</td>)}</tr>
          {Array.from({ length: Number(size) }, (_, f) => <tr key={f}><th className="pr-3 text-left text-xs font-normal text-muted whitespace-nowrap">Frame {f}</th>{steps.map((x, i) => <td key={i} className={cn("h-8 border border-border", i === s.index && "bg-accent-soft")}>{i <= s.index ? x.frames[f] ?? "" : ""}</td>)}</tr>)}
          <tr><th />{steps.map((x, i) => <td key={i} className="text-xs font-semibold text-bad">{i <= s.index && x.fault ? "F" : ""}</td>)}</tr>
        </tbody></table></div>
        <p aria-live="polite" className="text-sm">Page {now.page}: {now.fault ? `page fault${now.evicted === null ? ", loaded into a free frame" : `, evicted page ${now.evicted}`}` : "hit, already in memory"}.</p>
        <p className="text-sm">Faults so far: <b>{faults}</b>. Totals for this input: {(["FIFO", "LRU", "Optimal"] as const).map((p) => `${p} ${replacePages(refs, Number(size), p).filter((x) => x.fault).length}`).join(" · ")}</p>
        <StepControls s={s} length={steps.length} />
      </>}
    </div>
  );
}

export function AllocationSimulator() {
  const [blocksText, setBlocks] = useState("100 500 200 300 600"), [reqText, setReq] = useState("212 417 112 426"), [policy, setPolicy] = useState<FitPolicy>("First fit");
  const blocks = parseList(blocksText, 8, 9999), requests = parseList(reqText, 8, 9999), { placed, free } = allocate(blocks, requests, policy);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1 text-xs font-medium text-muted">Free blocks (KB)<Input value={blocksText} onChange={(e) => setBlocks(e.target.value)} className="text-fg" /></label>
        <label className="flex flex-col gap-1 text-xs font-medium text-muted">Requests (KB)<Input value={reqText} onChange={(e) => setReq(e.target.value)} className="text-fg" /></label>
        <Select label="Strategy" value={policy} onChange={(v) => setPolicy(v as FitPolicy)} options={["First fit", "Best fit", "Worst fit"]} />
      </div>
      <div className="space-y-2">{blocks.map((size, b) => (
        <div key={b}><p className="text-xs text-muted">Block {b + 1}: {size} KB, {free[b]} KB left</p>
          <div className="flex h-8 overflow-hidden rounded-md bg-surface-2">{placed.map((p, r) => p === b && <div key={r} style={{ width: `${(requests[r] / size) * 100}%` }} className="grid place-items-center border-r border-surface bg-primary text-xs font-medium text-primary-fg">R{r + 1}</div>)}</div></div>
      ))}</div>
      <ul className="text-sm">{requests.map((r, i) => <li key={i} className={placed[i] < 0 ? "text-bad" : ""}>R{i + 1} ({r} KB): {placed[i] < 0 ? "cannot be placed" : `block ${placed[i] + 1}`}</li>)}</ul>
    </div>
  );
}
