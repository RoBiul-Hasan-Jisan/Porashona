"use client";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge, Card, EmptyState, Input, ProgressBar, Select } from "@/components/ui/primitives";
import { categories } from "@/lib/data/courses";
import { exercises } from "@/lib/data/exercises";
import { useProgress } from "@/lib/hooks/useProgress";

const none = { q: "", subject: "All", topic: "All", difficulty: "All", language: "All", status: "All" };
export function PracticeLibrary() {
  const [f, set] = useState(none), { progress } = useProgress();
  const up = (k: keyof typeof none) => (v: string) => set({ ...f, [k]: v, ...(k === "subject" ? { topic: "All" } : {}) });
  const topics = [...new Set(exercises.filter((e) => f.subject === "All" || e.subject === f.subject).map((e) => e.topic))];
  const list = exercises.filter((e) => (!f.q || e.title.toLowerCase().includes(f.q.toLowerCase())) && (f.subject === "All" || e.subject === f.subject) && (f.topic === "All" || e.topic === f.topic) &&
    (f.difficulty === "All" || e.difficulty === f.difficulty) && (f.language === "All" || e.language === "any" || e.language === f.language) && (f.status === "All" || (f.status === "Solved") === !!progress.solved[e.id]));
  const solved = exercises.filter((e) => progress.solved[e.id]).length;
  return (
    <div className="space-y-5">
      <div><p className="mb-2 text-sm">{solved} of {exercises.length} marked solved</p><ProgressBar label="Exercises solved" value={(solved / exercises.length) * 100} /></div>
      <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <label className="flex flex-col gap-1 text-xs font-medium text-muted">Search<Input type="search" value={f.q} onChange={(e) => up("q")(e.target.value)} className="w-full text-fg" /></label>
        <Select label="Subject" value={f.subject} onChange={up("subject")} options={["All", ...categories.map((c) => [c.id, c.title] as [string, string])]} />
        <Select label="Topic" value={f.topic} onChange={up("topic")} options={["All", ...topics]} />
        <Select label="Difficulty" value={f.difficulty} onChange={up("difficulty")} options={["All", "Easy", "Medium", "Hard"]} />
        <Select label="Language" value={f.language} onChange={up("language")} options={["All", ["python", "Python"], ["cpp", "C++"], ["c", "C"], ["java", "Java"], ["javascript", "JavaScript"]]} />
        <Select label="Status" value={f.status} onChange={up("status")} options={["All", "Solved", "Unsolved"]} />
      </div>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{list.map((e) => { const ok = !!progress.solved[e.id]; return (
        <li key={e.id}><Link href={`/practice/${e.id}`} className="group block h-full"><Card className="flex h-full flex-col gap-3 p-4 group-hover:border-primary">
          <div className="flex items-center justify-between"><Badge tone={e.difficulty}>{e.difficulty}</Badge><CheckCircle2 className={ok ? "size-5 text-ok" : "size-5 text-border"} aria-label={ok ? "Solved" : "Not solved"} /></div>
          <h2 className="text-base">{e.title}</h2>
          <div className="mt-auto flex items-center justify-between gap-2"><Badge>{e.topic}</Badge><span className="inline-flex items-center gap-1 text-sm font-bold text-primary">{ok ? "Review" : "Solve"}<ArrowRight aria-hidden className="size-4" /></span></div>
        </Card></Link></li>
      ); })}</ul>
      {!list.length && <EmptyState title="No exercise matches these filters"><Button className="mt-3" variant="outline" onClick={() => set(none)}>Clear filters</Button></EmptyState>}
      <section><h2 className="mb-3 text-lg font-semibold">Problem-solving history</h2>
        {progress.history.length ? <ul className="space-y-1 text-sm">{progress.history.slice(0, 10).map((h, i) => <li key={h.at + i}><span className="text-muted">{new Date(h.at).toLocaleString()}</span> · {h.action} <Link className="text-primary underline" href={`/practice/${h.exercise}`}>{exercises.find((e) => e.id === h.exercise)?.title ?? h.exercise}</Link></li>)}</ul>
          : <EmptyState title="No attempts yet">Run code on a problem or mark it solved and it will appear here.</EmptyState>}
      </section>
    </div>
  );
}
