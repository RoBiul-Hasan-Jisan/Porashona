export interface Proc { id: string; arrival: number; burst: number; priority: number }
export type Policy = "FCFS" | "SJF" | "SRTF" | "Priority" | "RR";
export interface Slice { id: string | null; start: number; end: number }
export interface Row extends Proc { completion: number; turnaround: number; waiting: number; response: number }
export interface Schedule { slices: Slice[]; rows: Row[]; avgWaiting: number; avgTurnaround: number }

/** Unit-step CPU scheduler. Lower priority number = more urgent. Ties: earlier arrival, then list order. */
export function schedule(procs: Proc[], policy: Policy, quantum = 2): Schedule {
  if (procs.some((p) => !Number.isInteger(p.arrival) || !Number.isInteger(p.burst) || p.arrival < 0 || p.burst < 1))
    throw new Error("Arrival must be a whole number ≥ 0 and burst a whole number ≥ 1.");
  const q = Math.max(1, Math.floor(quantum) || 1);
  const left = new Map(procs.map((p) => [p.id, p.burst]));
  const first = new Map<string, number>(), done = new Map<string, number>();
  const byArrival = [...procs].sort((a, b) => a.arrival - b.arrival);
  const queue: Proc[] = [], slices: Slice[] = [];
  let t = 0, next = 0, running: Proc | null = null, used = 0;
  while (done.size < procs.length) {
    while (next < byArrival.length && byArrival[next].arrival <= t) queue.push(byArrival[next++]);
    // Round robin: a preempted process joins the queue behind processes that arrived during its slice.
    if (running && policy === "RR" && used === q) { queue.push(running); running = null; }
    if (running && policy === "SRTF") { queue.push(running); running = null; }
    if (!running && queue.length) {
      const key = (p: Proc) => policy === "SJF" ? p.burst : policy === "SRTF" ? left.get(p.id)! : policy === "Priority" ? p.priority : 0;
      if (policy !== "RR") queue.sort((a, b) => key(a) - key(b) || a.arrival - b.arrival || procs.indexOf(a) - procs.indexOf(b));
      running = queue.shift()!; used = 0;
      if (!first.has(running.id)) first.set(running.id, t);
    }
    const id: string | null = running?.id ?? null;
    const last = slices[slices.length - 1];
    if (last && last.id === id) last.end = t + 1; else slices.push({ id, start: t, end: t + 1 });
    t++;
    if (running) {
      used++;
      left.set(running.id, left.get(running.id)! - 1);
      if (left.get(running.id) === 0) { done.set(running.id, t); running = null; }
    }
  }
  const rows = procs.map((p) => {
    const completion = done.get(p.id)!, turnaround = completion - p.arrival;
    return { ...p, completion, turnaround, waiting: turnaround - p.burst, response: first.get(p.id)! - p.arrival };
  });
  const avg = (f: (r: Row) => number) => rows.length ? rows.reduce((s, r) => s + f(r), 0) / rows.length : 0;
  return { slices, rows, avgWaiting: avg((r) => r.waiting), avgTurnaround: avg((r) => r.turnaround) };
}

export type PagePolicy = "FIFO" | "LRU" | "Optimal";
export interface PageStep { page: number; frames: (number | null)[]; fault: boolean; evicted: number | null }
export function replacePages(refs: number[], size: number, policy: PagePolicy): PageStep[] {
  const frames: (number | null)[] = Array(size).fill(null), loaded: number[] = Array(size).fill(0), used: number[] = Array(size).fill(0);
  return refs.map((page, t) => {
    let slot = frames.indexOf(page), evicted: number | null = null;
    const fault = slot === -1;
    if (fault) {
      slot = frames.indexOf(null);
      if (slot === -1) {
        const nextUse = (p: number) => { const i = refs.indexOf(p, t + 1); return i === -1 ? Infinity : i; };
        const score = (i: number) => policy === "FIFO" ? -loaded[i] : policy === "LRU" ? -used[i] : nextUse(frames[i]!);
        slot = 0;
        for (let i = 1; i < size; i++) if (score(i) > score(slot)) slot = i;
        evicted = frames[slot];
      }
      frames[slot] = page; loaded[slot] = t;
    }
    used[slot] = t;
    return { page, frames: [...frames], fault, evicted };
  });
}

/** Banker's safety check; with `need` = outstanding requests this is also deadlock detection. */
export function safeSequence(available: number[], allocation: number[][], need: number[][]) {
  const work = [...available], done = allocation.map(() => false), order: number[] = [];
  let progressed = true;
  while (progressed) {
    progressed = false;
    allocation.forEach((row, i) => {
      if (!done[i] && need[i].every((n, r) => n <= work[r])) {
        row.forEach((v, r) => (work[r] += v)); done[i] = true; order.push(i); progressed = true;
      }
    });
  }
  return { safe: done.every(Boolean), order, blocked: done.map((d, i) => (d ? -1 : i)).filter((i) => i >= 0) };
}

export type FitPolicy = "First fit" | "Best fit" | "Worst fit";
export function allocate(blocks: number[], requests: number[], policy: FitPolicy) {
  const free = [...blocks];
  const placed = requests.map((size) => {
    const fits = free.map((f, i) => ({ f, i })).filter((b) => b.f >= size);
    if (!fits.length) return -1;
    if (policy === "Best fit") fits.sort((a, b) => a.f - b.f);
    if (policy === "Worst fit") fits.sort((a, b) => b.f - a.f);
    free[fits[0].i] -= size;
    return fits[0].i;
  });
  return { placed, free };
}
