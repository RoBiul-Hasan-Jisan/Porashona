import { test } from "node:test";
import assert from "node:assert/strict";
import { sortSteps, searchSteps, traverse, type SortId } from "../lib/utils/algorithms.ts";
import { schedule, replacePages, safeSequence, allocate } from "../lib/utils/os.ts";
import { confusion, gradientStep, mse, polyfit, seeded } from "../lib/utils/ml.ts";

test("every sort matches Array.sort on random input, including duplicates", () => {
  const rnd = seeded(7);
  for (const id of ["bubble", "selection", "insertion", "merge", "quick"] as SortId[])
    for (let t = 0; t < 200; t++) {
      const a = Array.from({ length: Math.floor(rnd() * 12) }, () => Math.floor(rnd() * 20));
      assert.deepEqual(sortSteps(id, a).at(-1)!.array, [...a].sort((x, y) => x - y), id);
    }
});
test("binary and linear search", () => {
  const a = [1, 4, 7, 9, 15];
  for (const m of ["linear", "binary"] as const) {
    for (const v of a) assert.equal(searchSteps(m, a, v).at(-1)!.mid, a.indexOf(v));
    assert.equal(searchSteps(m, a, 8).at(-1)!.found, false);
  }
});
test("BFS and DFS order", () => {
  const g = { A: ["B", "C"], B: ["A", "D"], C: ["A", "D"], D: ["B", "C"] };
  assert.deepEqual(traverse("bfs", g, "A").at(-1)!.visited, ["A", "B", "C", "D"]);
  assert.deepEqual(traverse("dfs", g, "A").at(-1)!.visited, ["A", "B", "D", "C"]);
});
// Silberschatz textbook workloads
const book = [{ id: "P1", arrival: 0, burst: 24, priority: 1 }, { id: "P2", arrival: 0, burst: 3, priority: 1 }, { id: "P3", arrival: 0, burst: 3, priority: 1 }];
test("FCFS, SJF, Round Robin averages", () => {
  assert.equal(schedule(book, "FCFS").avgWaiting, 17);
  assert.equal(schedule(book, "SJF").avgWaiting, 3);
  assert.equal(schedule(book, "RR", 4).avgWaiting.toFixed(2), "5.67");
});
test("SRTF, priority and idle time", () => {
  const p = [[0, 8], [1, 4], [2, 9], [3, 5]].map(([arrival, burst], i) => ({ id: `P${i + 1}`, arrival, burst, priority: 1 }));
  assert.equal(schedule(p, "SRTF").avgWaiting, 6.5);
  const q = [[10, 3], [1, 1], [2, 4], [1, 5], [5, 2]].map(([burst, priority], i) => ({ id: `P${i + 1}`, arrival: 0, burst, priority }));
  assert.equal(schedule(q, "Priority").avgWaiting, 8.2);
  const idle = schedule([{ id: "P1", arrival: 2, burst: 1, priority: 1 }], "FCFS");
  assert.deepEqual(idle.slices, [{ id: null, start: 0, end: 2 }, { id: "P1", start: 2, end: 3 }]);
  assert.throws(() => schedule([{ id: "x", arrival: 0, burst: 0, priority: 1 }], "FCFS"));
});
test("page replacement fault counts", () => {
  const refs = [7,0,1,2,0,3,0,4,2,3,0,3,2,1,2,0,1,7,0,1];
  const faults = (p: "FIFO" | "LRU" | "Optimal") => replacePages(refs, 3, p).filter((s) => s.fault).length;
  assert.deepEqual([faults("FIFO"), faults("LRU"), faults("Optimal")], [15, 12, 9]);
});
test("banker's algorithm and deadlock", () => {
  const alloc = [[0,1,0],[2,0,0],[3,0,2],[2,1,1],[0,0,2]], need = [[7,4,3],[1,2,2],[6,0,0],[0,1,1],[4,3,1]];
  assert.equal(safeSequence([3,3,2], alloc, need).safe, true);
  assert.deepEqual(safeSequence([0, 0], [[1, 0], [0, 1]], [[0, 1], [1, 0]]).blocked, [0, 1]);
});
test("fit strategies", () => {
  const blocks = [100, 500, 200, 300, 600], req = [212, 417, 112, 426];
  assert.deepEqual(allocate(blocks, req, "First fit").placed, [1, 4, 1, -1]);
  assert.deepEqual(allocate(blocks, req, "Best fit").placed, [3, 1, 2, 4]);
  assert.deepEqual(allocate(blocks, req, "Worst fit").placed, [4, 1, 4, -1]);
});
test("ML helpers", () => {
  const pts = [{ x: 0, y: 1 }, { x: 1, y: 3 }, { x: 2, y: 5 }];
  let m = { w: 0, b: 0 };
  for (let i = 0; i < 2000; i++) m = gradientStep(pts, m.w, m.b, 0.1);
  assert.ok(mse(pts, m.w, m.b) < 1e-6);
  const c = confusion([{ score: .9, label: 1 }, { score: .2, label: 1 }, { score: .8, label: 0 }, { score: .1, label: 0 }], .5);
  assert.deepEqual([c.tp, c.fp, c.tn, c.fn], [1, 1, 1, 1]);
  const fit = polyfit(pts, 1);
  assert.ok(Math.abs(fit[0] - 1) < 1e-6 && Math.abs(fit[1] - 2) < 1e-6);
});
