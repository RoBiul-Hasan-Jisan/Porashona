"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { EmptyState, Input, Select } from "@/components/ui/primitives";
import { categories, courses, lessonIndex, lessonsOf } from "@/lib/data/courses";
import { CourseCard } from "./course-card";

export function CourseExplorer() {
  const params = useSearchParams(), router = useRouter();
  const [query, setQuery] = useState(""), [level, setLevel] = useState("All");
  const category = params.get("category") ?? "all", q = query.trim().toLowerCase();
  const found = courses.filter((c) => (category === "all" || c.category === category) && (level === "All" || c.level === level) &&
    (!q || [c.title, c.summary.en, c.summary.bn, ...c.planned, ...lessonsOf(c).map((l) => l.title)].join(" ").toLowerCase().includes(q)));
  const lessons = q ? lessonIndex.filter((l) => l.title.toLowerCase().includes(q)).slice(0, 8) : [];
  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end gap-3">
        <label className="flex min-w-52 flex-1 flex-col gap-1 text-xs font-medium text-muted">Search courses and lessons<Input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Try “deadlock” or “loops”" className="text-fg" /></label>
        <Select label="Category" value={category} onChange={(v) => router.replace(v === "all" ? "/courses" : `/courses?category=${v}`, { scroll: false })} options={[["all", "All categories"], ...categories.map((c) => [c.id, c.title] as [string, string])]} />
        <Select label="Level" value={level} onChange={setLevel} options={["All", "Beginner", "Intermediate"]} />
      </div>
      {lessons.length > 0 && <div><h2 className="mb-2 text-sm font-medium">Matching lessons</h2><ul className="flex flex-wrap gap-2">{lessons.map((l) => <li key={l.key}><Link className="block rounded-lg border border-border bg-surface px-3 py-1.5 text-sm hover:border-primary" href={`/learn/${l.key}`}>{l.title} <span className="text-muted">· {l.courseTitle}</span></Link></li>)}</ul></div>}
      {categories.map((cat) => {
        const list = found.filter((c) => c.category === cat.id);
        return list.length > 0 && <section key={cat.id}><h2 className="text-xl font-semibold">{cat.title}</h2><p className="mb-4 text-sm text-muted">{cat.blurb}</p>
          <div className="shelf">{list.map((c, i) => <CourseCard key={c.slug} course={c} color={i} />)}</div></section>;
      })}
      {!found.length && <EmptyState title="No course matches">Clear the search or choose another category or level.</EmptyState>}
    </div>
  );
}
