export interface Point { x: number; y: number }
export const mse = (pts: Point[], w: number, b: number) => pts.reduce((s, p) => s + (w * p.x + b - p.y) ** 2, 0) / pts.length;
export function gradientStep(pts: Point[], w: number, b: number, rate: number) {
  let dw = 0, db = 0;
  for (const p of pts) { const e = w * p.x + b - p.y; dw += (2 * e * p.x) / pts.length; db += (2 * e) / pts.length; }
  return { w: w - rate * dw, b: b - rate * db };
}
export function confusion(samples: { score: number; label: 0 | 1 }[], threshold: number) {
  let tp = 0, fp = 0, tn = 0, fn = 0;
  for (const s of samples) {
    if (s.score >= threshold) { if (s.label) tp++; else fp++; } else if (s.label) fn++; else tn++;
  }
  const precision = tp + fp ? tp / (tp + fp) : 0, recall = tp + fn ? tp / (tp + fn) : 0;
  return { tp, fp, tn, fn, precision, recall, accuracy: (tp + tn) / samples.length, f1: precision + recall ? (2 * precision * recall) / (precision + recall) : 0 };
}
export function kmeansStep(pts: Point[], centers: Point[]) {
  const labels = pts.map((p) => centers.reduce((best, c, i) => (Math.hypot(p.x - c.x, p.y - c.y) < Math.hypot(p.x - centers[best].x, p.y - centers[best].y) ? i : best), 0));
  const next = centers.map((c, i) => {
    const mine = pts.filter((_, j) => labels[j] === i);
    return mine.length ? { x: mine.reduce((s, p) => s + p.x, 0) / mine.length, y: mine.reduce((s, p) => s + p.y, 0) / mine.length } : c;
  });
  return { labels, centers: next };
}
/** Least-squares polynomial fit (normal equations, Gaussian elimination). x should be scaled to about [-1, 1]. */
export function polyfit(pts: Point[], degree: number): number[] {
  const n = degree + 1;
  const m = Array.from({ length: n }, (_, r) => [
    ...Array.from({ length: n }, (_, c) => pts.reduce((s, p) => s + p.x ** (r + c), 0) + (r === c ? 1e-9 : 0)),
    pts.reduce((s, p) => s + p.y * p.x ** r, 0),
  ]);
  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let r = col + 1; r < n; r++) if (Math.abs(m[r][col]) > Math.abs(m[pivot][col])) pivot = r;
    [m[col], m[pivot]] = [m[pivot], m[col]];
    for (let r = 0; r < n; r++) if (r !== col) { const f = m[r][col] / m[col][col]; for (let c = col; c <= n; c++) m[r][c] -= f * m[col][c]; }
  }
  return m.map((row, i) => row[n] / row[i]);
}
export const predict = (coef: number[], x: number) => coef.reduce((s, c, i) => s + c * x ** i, 0);
/** Deterministic pseudo-random numbers so server and client render the same sample data. */
export function seeded(seed: number) { return () => ((seed = (seed * 48271) % 2147483647) / 2147483647); }
