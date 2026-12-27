"use client";
import { Award, Flame } from "lucide-react";
import Link from "next/link";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Button } from "@/components/ui/button";
import { Badge, Card, EmptyState, ProgressBar, Select } from "@/components/ui/primitives";
import { achievements } from "@/lib/data/achievements";
import { courses, lessonIndex, lessonsOf } from "@/lib/data/courses";
import { useProgress } from "@/lib/hooks/useProgress";
import { daysAgo, isoDay, streak } from "@/lib/utils/dates";

const Stat = ({ label, value }: { label: string; value: React.ReactNode }) => <Card className="p-4"><p className="text-xs text-muted">{label}</p><p className="mt-1 text-2xl font-semibold tabular-nums">{value}</p></Card>;
export function Dashboard() {
  const { progress, ready, setGoal } = useProgress();
  if (!ready) return <div role="status" className="h-64 animate-pulse rounded-xl bg-surface-2"><span className="sr-only">Loading your progress</span></div>;
  const completed = lessonIndex.filter((l) => progress.completed[l.key]);
  const week = Array.from({ length: 7 }, (_, i) => { const d = daysAgo(6 - i), day = isoDay(d); return { day: d.toLocaleDateString("en", { weekday: "short" }), Lessons: completed.filter((l) => progress.completed[l.key] === day).length, "All actions": progress.activity[day] ?? 0 }; });
  const weekLessons = week.reduce((s, d) => s + d.Lessons, 0);
  const started = courses.map((c) => { const keys = lessonsOf(c).map((l) => `${c.slug}/${l.slug}`); return { c, done: keys.filter((k) => progress.completed[k]).length, total: keys.length, visited: progress.recent.includes(c.slug) }; }).filter((x) => x.done || x.visited);
  const last = lessonIndex.find((l) => l.key === progress.last);
  const course = last?.course ?? "python";
  const next = lessonIndex.find((l) => l.course === course && !progress.completed[l.key] && l.key !== progress.last) ?? lessonIndex.find((l) => !progress.completed[l.key]);
  const earned = achievements.filter((a) => a.earned(progress)), days = streak(progress.activity);
  return (
    <div className="space-y-8">
      <Card className="flex flex-wrap items-center gap-4 bg-ink p-6 text-ink-fg">
        <div className="min-w-52 flex-1"><h2 className="text-xl font-semibold">{last ? "Welcome back" : "Welcome"}</h2><p className="text-sm text-ink-muted">{last ? `You stopped at “${last.title}” in ${last.courseTitle}.` : "Your progress is saved in this browser as you learn."}</p></div>
        <Button asChild><Link href={`/learn/${last?.key ?? "python/introduction"}`}>{last ? "Continue learning" : "Start your first lesson"}</Link></Button>
      </Card>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Current streak" value={<span className="flex items-center gap-1"><Flame className="size-5 text-warn" />{days} {days === 1 ? "day" : "days"}</span>} />
        <Stat label="Lessons completed" value={completed.length} />
        <Stat label="Overall progress" value={`${Math.round((completed.length / lessonIndex.length) * 100)}%`} />
        <Stat label="Exercises solved" value={Object.keys(progress.solved).length} />
      </div>
      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <Card className="p-5"><h2 className="mb-3 font-semibold">Last 7 days</h2>
          <div className="h-56" aria-label="Weekly study activity chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={week}><CartesianGrid vertical={false} stroke="var(--border)" /><XAxis dataKey="day" stroke="var(--muted)" fontSize={12} /><YAxis allowDecimals={false} stroke="var(--muted)" fontSize={12} width={28} /><Tooltip contentStyle={{ background: "var(--surface)", border: "1px solid var(--border)" }} cursor={{ fill: "var(--surface-2)" }} /><Bar dataKey="All actions" fill="var(--border)" radius={4} /><Bar dataKey="Lessons" fill="var(--primary)" radius={4} /></BarChart></ResponsiveContainer></div>
        </Card>
        <Card className="space-y-3 p-5"><h2 className="font-semibold">Weekly goal</h2>
          <p className="text-sm">{weekLessons} of {progress.weeklyGoal} lessons in the last 7 days</p><ProgressBar label="Weekly goal" value={Math.min(100, (weekLessons / progress.weeklyGoal) * 100)} />
          <Select label="Change goal" value={String(progress.weeklyGoal)} onChange={(v) => setGoal(Number(v))} options={["3", "5", "7", "10"]} />
          {next && <div className="border-t border-border pt-3"><p className="text-xs text-muted">Recommended next</p><Link className="font-medium text-primary underline" href={`/learn/${next.key}`}>{next.title}</Link><p className="text-xs text-muted">{next.courseTitle}</p></div>}
        </Card>
      </div>
      <section><h2 className="mb-3 text-lg font-semibold">Courses in progress and recently visited</h2>
        {started.length ? <div className="grid gap-3 sm:grid-cols-2">{started.map(({ c, done, total }) => <Card key={c.slug} className="p-4"><Link href={`/courses/${c.slug}`} className="font-medium hover:text-primary">{c.title}</Link><p className="mb-2 text-xs text-muted">{done} / {total} lessons</p><ProgressBar label={c.title} value={(done / total) * 100} /></Card>)}</div>
          : <EmptyState title="No courses started"><Link href="/courses" className="text-primary underline">Choose your first course</Link></EmptyState>}
      </section>
      <div className="grid gap-6 lg:grid-cols-2">
        <section><h2 className="mb-3 text-lg font-semibold">Bookmarked lessons</h2>
          {progress.bookmarks.length ? <ul className="space-y-2">{progress.bookmarks.map((k) => { const l = lessonIndex.find((x) => x.key === k); return l && <li key={k}><Link href={`/learn/${k}`} className="block rounded-lg border border-border bg-surface px-3 py-2 text-sm hover:border-primary">{l.title} <span className="text-muted">· {l.courseTitle}</span></Link></li>; })}</ul>
            : <EmptyState title="No bookmarks">Bookmark a lesson to find it here.</EmptyState>}
        </section>
        <section><h2 className="mb-3 text-lg font-semibold">Achievements</h2>
          <ul className="grid gap-2 sm:grid-cols-2">{achievements.map((a) => { const got = earned.includes(a); return <li key={a.id} className={`rounded-lg border border-border p-3 text-sm ${got ? "bg-surface" : "opacity-60"}`}><p className="flex items-center gap-2 font-medium"><Award className="size-4" />{a.title}</p><p className="text-xs text-muted">{a.description}</p>{got && <Badge tone="Easy">Earned</Badge>}</li>; })}</ul>
        </section>
      </div>
    </div>
  );
}
