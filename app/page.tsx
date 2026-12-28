import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { CourseCard } from "@/components/courses/course-card";
import { HeroVisual } from "@/components/home/hero-visual";
import { LabShowcase } from "@/components/home/lab-showcase";
import { ProgressPreview } from "@/components/home/progress-preview";
import { Mascot } from "@/components/shared/mascot";
import { T } from "@/components/shared/language";
import { Container, Section } from "@/components/shared/section";
import { Button } from "@/components/ui/button";
import { Badge, Card } from "@/components/ui/primitives";
import { visualizers } from "@/components/visualizers/catalog";
import { categories, courses, getCourse } from "@/lib/data/courses";
import { exercises } from "@/lib/data/exercises";
import { roadmaps } from "@/lib/data/roadmaps";
import type { CategoryId } from "@/lib/types";

const more = (href: string, text: string) => <Link href={href} className="flex items-center gap-1 text-sm font-medium text-primary">{text}<ArrowRight className="size-4" /></Link>;

const subjectMascots: Record<CategoryId, string> = {
  programming: "/subjects/programming.webp",
  dsa: "/subjects/dsa.webp",
  os: "/subjects/operating-systems.webp",
  ml: "/subjects/machine-learning.webp",
  se: "/subjects/software-engineering.webp",
};
export default function Home() {
  const path = roadmaps[1];
  return (
    <>
      <div className="brand-hero relative isolate overflow-hidden border-b border-border">
        <Container className="grid items-center gap-10 pt-10 pb-28 lg:grid-cols-[1.1fr_1fr] lg:pt-16 lg:pb-40">
          <div>
            <div className="mb-4 flex items-center gap-3">
              <Mascot pose="rocket" size={118} priority animated className="drop-shadow-xl" />
              <span className="brand-chip inline-flex rounded-full px-3 py-1.5 text-[11px] font-extrabold tracking-[0.12em]">LEARN · EXPLORE · BUILD</span>
            </div>
            <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl"><T en="Understand Computer Science. Build What Comes Next." bn="Computer Science বুঝুন। আগামীটা গড়ুন।" /></h1>
            <p className="mt-5 max-w-lg text-lg text-muted"><T en="Learn programming, algorithms, operating systems, and machine learning through interactive lessons, visual experiments, and hands-on practice." bn="Interactive lesson, visual experiment ও হাতে-কলমে অনুশীলনের মাধ্যমে programming, algorithm, operating system এবং machine learning শিখুন।" /></p>
            <div className="mt-7 flex flex-wrap gap-3"><Button asChild size="lg"><Link href="/learn/python/introduction"><T en="Start Learning" bn="শেখা শুরু করুন" /></Link></Button><Button asChild size="lg" variant="outline" className="border-brand-orange/60 hover:bg-brand-orange-soft"><Link href="/courses"><T en="Explore Courses" bn="কোর্স দেখুন" /></Link></Button></div>
          </div>
          <HeroVisual />
        </Container>
      </div>
      <Section title={<T en="Featured learning paths" bn="বাছাই করা learning path" />} action={more("/roadmaps", "All roadmaps")}>
        <div className="grid gap-4 md:grid-cols-3">{roadmaps.slice(0, 3).map((r) => <Link key={r.slug} href="/roadmaps"><Card className="h-full p-5 hover:border-primary"><h3 className="font-semibold">{r.title}</h3><p className="mt-1 text-sm text-muted">{r.summary}</p><p className="mt-3 text-xs text-muted">{r.steps.length} steps · about {r.steps.reduce((s, x) => s + x.hours, 0)} hours</p></Card></Link>)}</div>
      </Section>
      <Section title={<T en="Explore CSE subjects" bn="CSE-র বিষয়গুলো" />} className="bg-surface">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{categories.map((c) => <Link key={c.id} href={`/courses?category=${c.id}`} className="flex items-center gap-4 rounded-3xl border border-border bg-bg p-5 hover:border-primary hover:bg-accent-soft"><Image src={subjectMascots[c.id]} alt="" aria-hidden width={88} height={88} sizes="88px" className="h-[88px] w-[88px] shrink-0 object-contain drop-shadow-[0_5px_10px_rgba(12,8,30,0.35)]" /><span><h3 className="text-lg">{c.title}</h3><p className="mt-1 text-sm text-muted">{c.blurb}</p></span></Link>)}</div>
      </Section>
      <Section title={<T en="Learn by experimenting" bn="পরীক্ষা করে শিখুন" />} description="These are live. Change the inputs."><LabShowcase /></Section>
      <Section title="Featured visualizations" className="bg-surface">
        <ul className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">{Object.entries(visualizers).map(([id, v]) => <li key={id} className="border-t border-border"><Link href={`/learn/${v.lesson}`} className="block py-4 hover:text-primary"><p className="font-medium">{v.title}</p><p className="text-sm text-muted">{v.blurb}</p></Link></li>)}</ul>
      </Section>
      <Section title={<T en="Core courses" bn="মূল কোর্স" />} description="Start with one of the four pillars." action={more("/courses", `All ${courses.length} courses`)}>
        <div className="shelf">{["python", "dsa", "operating-systems", "machine-learning"].map((s, i) => <CourseCard key={s} course={getCourse(s)!} color={i} />)}</div>
      </Section>
      <Section title="Practice and coding challenges" action={more("/practice", "All problems")} className="bg-surface">
        <Card className="divide-y divide-border">{[exercises[3], exercises[6], exercises[9]].map((e) => <Link key={e.id} href={`/practice/${e.id}`} className="flex flex-wrap items-center gap-3 p-4 hover:bg-surface-2"><span className="flex-1 font-medium">{e.title}</span><Badge>{e.topic}</Badge><Badge tone={e.difficulty}>{e.difficulty}</Badge></Link>)}</Card>
      </Section>
      <Section title={`Roadmap: ${path.title}`} description={path.summary} action={more("/roadmaps", "Track your progress")}>
        <ol className="grid gap-3 md:grid-cols-4">{path.steps.map((s, i) => <li key={s.id} className="border-t-2 border-primary pt-3"><p className="text-xs text-muted">Step {i + 1}</p><p className="font-medium">{s.title}</p><p className="text-sm text-muted">{s.detail}</p></li>)}</ol>
      </Section>
      <Section title="Your progress and achievements" className="bg-surface"><ProgressPreview /></Section>
      <Section title="Community and contributors" description="Spotted a mistake or know a great resource? Contributions are reviewed before they are published.">
        <Button asChild variant="outline"><Link href="/resources#contribute">Suggest or report</Link></Button>
      </Section>
      <Container className="pb-16"><div className="rounded-2xl bg-ink p-8 text-ink-fg sm:p-12">
        <h2 className="max-w-xl text-2xl font-semibold sm:text-3xl">Don&apos;t just watch. Understand. Experiment. Code. Build.</h2>
        <div className="mt-6 flex flex-wrap gap-3"><Button asChild size="lg"><Link href="/courses">Start Learning</Link></Button><Button asChild size="lg" variant="outline" className="text-fg"><Link href="/playground">Open the playground</Link></Button></div>
      </div></Container>
    </>
  );
}
