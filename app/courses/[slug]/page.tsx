import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CourseCard } from "@/components/courses/course-card";
import { Syllabus } from "@/components/courses/syllabus";
import { T } from "@/components/shared/language";
import { Container, Section } from "@/components/shared/section";
import { Badge, Card } from "@/components/ui/primitives";
import { courses, getCourse } from "@/lib/data/courses";

type Props = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => courses.map((c) => ({ slug: c.slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = getCourse((await params).slug);
  return c ? { title: c.title, description: c.summary.en } : {};
}
export default async function CoursePage({ params }: Props) {
  const course = getCourse((await params).slug);
  if (!course) notFound();
  const modules = course.modules.map((m) => ({ title: m.title, titleBn: m.titleBn, lessons: m.lessons.map(({ slug, title, titleBn, minutes }) => ({ slug, title, titleBn, minutes })) }));
  return (
    <>
      <div className="bg-ink text-ink-fg"><Container className="py-12">
        <div className="flex gap-2"><Badge tone="accent">{course.level}</Badge><Badge><T en={`About ${course.hours} h`} bn={`প্রায় ${course.hours} ঘণ্টা`} /></Badge></div>
        <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">{course.title}</h1>
        <p className="mt-2 max-w-2xl text-ink-muted"><T {...course.summary} /></p>
        <p className="mt-4 text-sm text-ink-muted">Author: {course.author}</p>
      </Container></div>
      <Container className="grid gap-8 py-10 lg:grid-cols-[1fr_320px]">
        <div><h2 className="mb-4 text-xl font-semibold"><T en="Syllabus" bn="সিলেবাস" /></h2><Syllabus course={course.slug} modules={modules} />
          {course.planned.length > 0 && <div className="mt-6"><h3 className="text-sm font-medium">Planned topics (lessons not written yet)</h3><ul className="mt-2 flex flex-wrap gap-2">{course.planned.map((t) => <li key={t}><Badge>{t}</Badge></li>)}</ul></div>}
        </div>
        <aside className="space-y-4">
          {([[<T key="o" en="What you will learn" bn="যা শিখবেন" />, course.outcomes], [<T key="p" en="Prerequisites" bn="আগে যা জানা দরকার" />, course.prerequisites]] as const).map(([title, items]) => (
            <Card key={items[0]} className="p-5"><h2 className="font-semibold">{title}</h2><ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted">{items.map((i) => <li key={i}>{i}</li>)}</ul></Card>
          ))}
        </aside>
      </Container>
      <Section title="Related courses"><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{course.related.map(getCourse).map((c) => c && c.slug !== course.slug && <CourseCard key={c.slug} course={c} />)}</div></Section>
    </>
  );
}
