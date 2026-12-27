/** Pure step generators for the DSA visualizers. */
export type SortId = "bubble" | "selection" | "insertion" | "merge" | "quick";
export interface Step { array: number[]; active: number[]; kind: "start" | "compare" | "swap" | "write" | "done"; note: string; comparisons: number; moves: number; sorted: number[] }

export function sortSteps(algorithm: SortId, input: number[]): Step[] {
  const a = [...input], steps: Step[] = [], sorted = new Set<number>();
  let comparisons = 0, moves = 0;
  const push = (kind: Step["kind"], active: number[], note: string) =>
    steps.push({ array: [...a], active, kind, note, comparisons, moves, sorted: [...sorted] });
  const compare = (i: number, j: number) => { comparisons++; push("compare", [i, j], `Compare ${a[i]} and ${a[j]}`); return a[i] - a[j]; };
  const swap = (i: number, j: number) => { [a[i], a[j]] = [a[j], a[i]]; moves++; push("swap", [i, j], `Swap: ${a[j]} and ${a[i]} change places`); };
  push("start", [], "Initial array");
  const n = a.length;
  if (algorithm === "bubble") {
    for (let end = n - 1; end > 0; end--) {
      let swapped = false;
      for (let j = 0; j < end; j++) if (compare(j, j + 1) > 0) { swap(j, j + 1); swapped = true; }
      sorted.add(end);
      if (!swapped) break;
    }
  } else if (algorithm === "selection") {
    for (let i = 0; i < n - 1; i++) {
      let min = i;
      for (let j = i + 1; j < n; j++) if (compare(j, min) < 0) min = j;
      if (min !== i) swap(i, min);
      sorted.add(i);
    }
  } else if (algorithm === "insertion") {
    for (let i = 1; i < n; i++) for (let j = i; j > 0 && compare(j - 1, j) > 0; j--) swap(j - 1, j);
  } else if (algorithm === "merge") {
    const merge = (lo: number, hi: number) => {
      if (hi - lo < 1) return;
      const mid = (lo + hi) >> 1;
      merge(lo, mid); merge(mid + 1, hi);
      const left = a.slice(lo, mid + 1), right = a.slice(mid + 1, hi + 1);
      let i = 0, j = 0, k = lo;
      while (i < left.length || j < right.length) {
        let takeLeft = j >= right.length;
        if (i < left.length && j < right.length) { comparisons++; push("compare", [k], `Compare ${left[i]} and ${right[j]} from the two halves`); takeLeft = left[i] <= right[j]; }
        a[k] = takeLeft ? left[i++] : right[j++]; moves++;
        push("write", [k], `Write ${a[k]} at index ${k}`); k++;
      }
    };
    merge(0, n - 1);
  } else {
    const quick = (lo: number, hi: number) => {
      if (lo > hi) return;
      let p = lo;
      for (let j = lo; j < hi; j++) if (compare(j, hi) < 0) { if (j !== p) swap(p, j); p++; }
      if (p !== hi) swap(p, hi);
      sorted.add(p);
      quick(lo, p - 1); quick(p + 1, hi);
    };
    quick(0, n - 1);
  }
  a.forEach((_, i) => sorted.add(i));
  push("done", [], "The array is sorted");
  return steps;
}

export interface SearchStep { lo: number; hi: number; mid: number; note: string; found: boolean }
export function searchSteps(mode: "linear" | "binary", a: number[], target: number): SearchStep[] {
  const steps: SearchStep[] = [];
  if (mode === "linear") {
    for (let i = 0; i < a.length; i++) {
      const found = a[i] === target;
      steps.push({ lo: i, hi: a.length - 1, mid: i, found, note: found ? `Found ${target} at index ${i}` : `a[${i}] = ${a[i]} is not ${target}` });
      if (found) return steps;
    }
  } else {
    let lo = 0, hi = a.length - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1, found = a[mid] === target;
      steps.push({ lo, hi, mid, found, note: found ? `Found ${target} at index ${mid}` : a[mid] < target ? `a[${mid}] = ${a[mid]} is too small: keep the right half` : `a[${mid}] = ${a[mid]} is too large: keep the left half` });
      if (found) return steps;
      if (a[mid] < target) lo = mid + 1; else hi = mid - 1;
    }
  }
  steps.push({ lo: 0, hi: -1, mid: -1, found: false, note: `${target} is not in the array` });
  return steps;
}

export interface TraversalStep { current: string; visited: string[]; frontier: string[] }
export function traverse(mode: "bfs" | "dfs", graph: Record<string, string[]>, start: string): TraversalStep[] {
  const steps: TraversalStep[] = [], visited: string[] = [];
  const frontier = [start];
  while (frontier.length) {
    const current = mode === "bfs" ? frontier.shift()! : frontier.pop()!;
    if (visited.includes(current)) continue;
    visited.push(current);
    const next = graph[current].filter((n) => !visited.includes(n));
    if (mode === "dfs") frontier.push(...[...next].reverse());
    else frontier.push(...next.filter((n) => !frontier.includes(n)));
    steps.push({ current, visited: [...visited], frontier: [...frontier] });
  }
  return steps;
}
