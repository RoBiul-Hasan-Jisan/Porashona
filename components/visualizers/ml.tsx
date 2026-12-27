"use client";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/primitives";
import { confusion, gradientStep, kmeansStep, mse, polyfit, predict, seeded, type Point } from "@/lib/utils/ml";

const Slider = ({ label, value, min, max, step, onChange }: { label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void }) => (
  <label className="block text-sm">{label}: <b className="tabular-nums">{value.toFixed(2)}</b><input type="range" className="block w-full" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} /></label>
);
/** 0..10 data space mapped onto the SVG. */
const sx = (x: number) => 20 + x * 36, sy = (y: number) => 260 - y * 24;
const Plot = ({ label, children }: { label: string; children: ReactNode }) => (
  <svg viewBox="0 0 400 280" className="w-full max-w-xl rounded-lg bg-surface-2" role="img" aria-label={label}>
    <path d={`M20 20V260H380`} fill="none" stroke="var(--border)" strokeWidth={2} />{children}
  </svg>
);

const study: Point[] = (() => { const r = seeded(11); return Array.from({ length: 14 }, (_, i) => { const x = 0.5 + i * 0.65; return { x, y: 0.75 * x + 1.6 + (r() - 0.5) * 1.6 }; }); })();
export function RegressionLab() {
  const [w, setW] = useState(0.2), [b, setB] = useState(4), [training, setTraining] = useState(false), [epochs, setEpochs] = useState(0);
  useEffect(() => {
    if (!training) return;
    const t = setTimeout(() => {
      const n = gradientStep(study, w, b, 0.02);
      setW(n.w); setB(n.b); setEpochs((e) => e + 1);
      if (Math.abs(n.w - w) + Math.abs(n.b - b) < 1e-4) setTraining(false);
    }, 40);
    return () => clearTimeout(t);
  }, [training, w, b]);
  const manual = (set: (v: number) => void) => (v: number) => { setTraining(false); setEpochs(0); set(v); };
  return (
    <div className="space-y-3">
      <Plot label="Data points and prediction line">
        {study.map((p, i) => <g key={i}><line x1={sx(p.x)} y1={sy(p.y)} x2={sx(p.x)} y2={sy(w * p.x + b)} stroke="var(--bad)" strokeOpacity={0.5} /><circle cx={sx(p.x)} cy={sy(p.y)} r={4.5} fill="var(--primary)" /></g>)}
        <line x1={sx(0)} y1={sy(b)} x2={sx(10)} y2={sy(w * 10 + b)} stroke="var(--fg)" strokeWidth={2} />
      </Plot>
      <div className="grid gap-3 sm:grid-cols-2"><Slider label="Weight w" value={w} min={-1} max={2} step={0.01} onChange={manual(setW)} /><Slider label="Bias b" value={b} min={-1} max={7} step={0.01} onChange={manual(setB)} /></div>
      <p className="text-sm">Mean squared error: <b className="tabular-nums">{mse(study, w, b).toFixed(3)}</b> · training steps: {epochs}</p>
      <div className="flex gap-2"><Button size="sm" onClick={() => setTraining(!training)}>{training ? "Stop" : "Train with gradient descent"}</Button><Button size="sm" variant="outline" onClick={() => { setTraining(false); setW(0.2); setB(4); setEpochs(0); }}>Reset</Button></div>
      <p className="text-sm text-muted">Red segments are errors. Each training step nudges w and b in the direction that shrinks their average square.</p>
    </div>
  );
}

const samples = (() => { const r = seeded(5); return Array.from({ length: 40 }, (_, i) => { const label = (i % 2) as 0 | 1; return { label, score: Math.min(0.99, Math.max(0.01, (label ? 0.64 : 0.36) + (r() - 0.5) * 0.55)), jitter: r() }; }); })();
export function ClassificationLab() {
  const [threshold, setThreshold] = useState(0.5);
  const m = confusion(samples, threshold), x = (s: number) => 20 + s * 360;
  const cells: [string, number, boolean][] = [["True negative", m.tn, true], ["False positive", m.fp, false], ["False negative", m.fn, false], ["True positive", m.tp, true]];
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 400 130" className="w-full max-w-xl rounded-lg bg-surface-2" role="img" aria-label="Classifier scores by true class">
        <line x1={x(threshold)} x2={x(threshold)} y1={8} y2={122} stroke="var(--fg)" strokeWidth={2} />
        {samples.map((s, i) => <circle key={i} cx={x(s.score)} cy={(s.label ? 20 : 75) + s.jitter * 35} r={4.5} fill={s.label ? "var(--primary)" : "var(--warn)"} />)}
        <text x={24} y={16} fontSize={10} fill="var(--muted)">actual positive</text><text x={24} y={124} fontSize={10} fill="var(--muted)">actual negative</text>
      </svg>
      <Slider label="Decision threshold" value={threshold} min={0} max={1} step={0.01} onChange={setThreshold} />
      <div className="grid max-w-md grid-cols-2 gap-2">{cells.map(([name, n, good]) => <div key={name} className={`rounded-lg p-3 ${good ? "bg-ok/12" : "bg-bad/12"}`}><p className="text-xs text-muted">{name}</p><p className="text-2xl font-semibold tabular-nums">{n}</p></div>)}</div>
      <p className="text-sm">Accuracy {(m.accuracy * 100).toFixed(0)}% · Precision {(m.precision * 100).toFixed(0)}% · Recall {(m.recall * 100).toFixed(0)}% · F1 {(m.f1 * 100).toFixed(0)}%</p>
    </div>
  );
}

const cloud: Point[] = (() => { const r = seeded(23); return [[2.5, 7], [7.5, 7.5], [5, 2.5]].flatMap(([cx, cy]) => Array.from({ length: 16 }, () => ({ x: cx + (r() - 0.5) * 3, y: cy + (r() - 0.5) * 3 }))); })();
const palette = ["var(--primary)", "var(--warn)", "var(--ok)", "var(--bad)", "var(--muted)"];
export function KMeansLab() {
  const start = (k: number, seed: number) => { const r = seeded(seed); return Array.from({ length: k }, () => ({ x: 1 + r() * 8, y: 1 + r() * 8 })); };
  const [k, setK] = useState(3), [seed, setSeed] = useState(3), [centers, setCenters] = useState(() => start(3, 3)), [iteration, setIteration] = useState(0), [stable, setStable] = useState(false);
  const labels = kmeansStep(cloud, centers).labels;
  const restart = (nk: number, ns: number) => { setK(nk); setSeed(ns); setCenters(start(nk, ns)); setIteration(0); setStable(false); };
  const step = () => { const n = kmeansStep(cloud, centers).centers; setStable(n.every((c, i) => Math.hypot(c.x - centers[i].x, c.y - centers[i].y) < 1e-6)); setCenters(n); setIteration(iteration + 1); };
  return (
    <div className="space-y-3">
      <Plot label="Points coloured by nearest centre">
        {cloud.map((p, i) => <circle key={i} cx={sx(p.x)} cy={sy(p.y)} r={4} fill={palette[labels[i]]} fillOpacity={0.75} />)}
        {centers.map((c, i) => <path key={i} d={`M${sx(c.x)} ${sy(c.y) - 9}l9 9l-9 9l-9-9z`} fill={palette[i]} stroke="var(--fg)" strokeWidth={2} />)}
      </Plot>
      <div className="flex flex-wrap items-end gap-2">
        <Select label="Clusters k" value={String(k)} onChange={(v) => restart(Number(v), seed)} options={["2", "3", "4", "5"]} />
        <Button onClick={step} disabled={stable}>Move centres</Button><Button variant="outline" onClick={() => restart(k, seed + 7)}>New start</Button>
      </div>
      <p aria-live="polite" className="text-sm">{stable ? `Converged after ${iteration - 1} updates.` : `Iteration ${iteration}. Diamonds are centres.`}</p>
    </div>
  );
}

/** x in [-1, 1]; even indices train, odd indices test (a fixed 50/50 split). */
const wave: Point[] = (() => { const r = seeded(41); return Array.from({ length: 24 }, (_, i) => { const x = -1 + (i * 2) / 23; return { x, y: Math.sin(x * 2.6) + (r() - 0.5) * 0.7 }; }); })();
const train = wave.filter((_, i) => i % 2 === 0), test = wave.filter((_, i) => i % 2 === 1);
const error = (c: number[], pts: Point[]) => pts.reduce((s, p) => s + (predict(c, p.x) - p.y) ** 2, 0) / pts.length;
export function OverfittingLab() {
  const [degree, setDegree] = useState(1);
  const coef = useMemo(() => polyfit(train, degree), [degree]);
  const px = (x: number) => 200 + x * 175, py = (y: number) => 140 - y * 70;
  const curve = Array.from({ length: 121 }, (_, i) => { const x = -1 + i / 60; return `${i ? "L" : "M"}${px(x).toFixed(1)} ${py(Math.max(-2.2, Math.min(2.2, predict(coef, x)))).toFixed(1)}`; }).join("");
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 400 280" className="w-full max-w-xl rounded-lg bg-surface-2" role="img" aria-label={`Polynomial of degree ${degree}`}>
        <path d={curve} fill="none" stroke="var(--fg)" strokeWidth={2} />
        {train.map((p, i) => <circle key={i} cx={px(p.x)} cy={py(p.y)} r={4.5} fill="var(--primary)" />)}
        {test.map((p, i) => <circle key={i} cx={px(p.x)} cy={py(p.y)} r={4.5} fill="none" stroke="var(--warn)" strokeWidth={2} />)}
      </svg>
      <label className="block text-sm">Polynomial degree: <b>{degree}</b><input type="range" min={1} max={11} value={degree} onChange={(e) => setDegree(Number(e.target.value))} className="block w-full" /></label>
      <p className="text-sm"><span className="text-primary">● Train error {error(coef, train).toFixed(3)}</span> · <span className="text-warn">○ Test error {error(coef, test).toFixed(3)}</span></p>
      <p className="text-sm text-muted">The model only sees the filled points. Watch the test error as the curve gets more flexible.</p>
    </div>
  );
}
