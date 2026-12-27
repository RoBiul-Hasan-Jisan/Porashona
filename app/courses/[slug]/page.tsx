import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CourseCard } from "@/components/courses/course-card";
import { Syllabus } from "@/components/courses/syllabus";
import { T } from "@/components/shared/language";
import { Container, Section } from "@/components/shared/section";
import { Badge, Card } from "@/components/ui/primitives";
import { premiumKeys } from "@/lib/access";
import { hasPro } from "@/lib/server/billing";
import { currentUser } from "@/lib/server/session";
import { getCourse } from "@/lib/data/courses";

type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = getCourse((await params).slug);
  return c ? { title: c.title, description: c.summary.en } : {};
}
export default async function CoursePage({ params }: Props) {
  const course = getCourse((await params).slug);
  if (!course) notFound();
  const pro = await hasPro(await currentUser());
  const modules = course.modules.map((m) => ({ title: m.title, lessons: m.lessons.map(({ slug, title, minutes }) => ({ slug, title, minutes, locked: !pro && premiumKeys.has(`${course.slug}/${slug}`) })) }));
  return (
    <>
      <div className="bg-ink text-ink-fg"><Container className="py-12">
        <div className="flex gap-2"><Badge tone="accent">{course.level}</Badge><Badge>About {course.hours} h</Badge></div>
        <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">{course.title}</h1>
        <p className="mt-2 max-w-2xl text-ink-muted"><T {...course.summary} /></p>
        <p className="mt-4 text-sm text-ink-muted">Author: {course.author}</p>
      </Container></div>
      <Container className="grid gap-8 py-10 lg:grid-cols-[1fr_320px]">
        <div><h2 className="mb-4 text-xl font-semibold">Syllabus</h2><Syllabus course={course.slug} modules={modules} />
          {course.planned.length > 0 && <div className="mt-6"><h3 className="text-sm font-medium">Planned topics (lessons not written yet)</h3><ul className="mt-2 flex flex-wrap gap-2">{course.planned.map((t) => <li key={t}><Badge>{t}</Badge></li>)}</ul></div>}
        </div>
        <aside className="space-y-4">
          {([["What you will learn", course.outcomes], ["Prerequisites", course.prerequisites]] as const).map(([title, items]) => (
            <Card key={title} className="p-5"><h2 className="font-semibold">{title}</h2><ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted">{items.map((i) => <li key={i}>{i}</li>)}</ul></Card>
          ))}
        </aside>
      </Container>
      <Section title="Related courses"><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{course.related.map(getCourse).map((c) => c && c.slug !== course.slug && <CourseCard key={c.slug} course={c} />)}</div></Section>
    </>
  );
}
