import { AlertTriangle, ArrowLeft, ArrowRight, BookOpen, CircleHelp, Code2, Dumbbell, FlaskConical, Lightbulb, Lock, Target, Workflow } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ComponentProps, ReactNode } from "react";
import { BigIdea, Flow, Mistakes, Objectives, Panel, Points, Practice } from "@/components/lessons/classic";
import { LessonActions, RecordVisit } from "@/components/lessons/actions";
import { Mascot } from "@/components/shared/mascot";
import { Experiment } from "@/components/lessons/experiment";
import { QuizBox } from "@/components/lessons/quiz";
import { LessonSidebar } from "@/components/lessons/sidebar";
import { headingsOf, Notes, type Block, type NotesData } from "@/components/lessons/notes";
import { CopyButton } from "@/components/shared/copy-button";
import { T } from "@/components/shared/language";
import { Formula } from "@/components/shared/math";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/primitives";
import { Visualizer } from "@/components/visualizers";
import { visualizers } from "@/components/visualizers/catalog";
import depthNotes from "@/lib/data/depth.json";
import { premiumKeys } from "@/lib/access";
import { getCourse, lessonsOf } from "@/lib/data/courses";
import { hasPro } from "@/lib/server/billing";
import { currentUser } from "@/lib/server/session";

const looks: Record<string, Pick<ComponentProps<typeof Panel>, "icon" | "tone">> = {
  objectives: { icon: <Target /> }, concept: { icon: <Lightbulb /> }, detail: { icon: <BookOpen /> }, diagram: { icon: <Workflow /> },
  code: { icon: <Code2 /> }, experiment: { icon: <FlaskConical />, tone: "ok" }, mistakes: { icon: <AlertTriangle />, tone: "bad" },
  quiz: { icon: <CircleHelp />, tone: "warn" }, practice: { icon: <Dumbbell />, tone: "ok" }, locked: { icon: <Lock />, tone: "warn" },
};
type Props = { params: Promise<{ courseSlug: string; lessonSlug: string }> };
async function find({ params }: Props) {
  const { courseSlug, lessonSlug } = await params;
  const course = getCourse(courseSlug), lessons = course ? lessonsOf(course) : [], index = lessons.findIndex((l) => l.slug === lessonSlug);
  return course && index >= 0 ? { course, lesson: lessons[index], prev: lessons[index - 1], next: lessons[index + 1] } : null;
}
export async function generateMetadata(props: Props): Promise<Metadata> {
  const f = await find(props);
  return f ? { title: `${f.lesson.title} · ${f.course.title}`, description: f.lesson.intro.en } : {};
}
export default async function LessonPage(props: Props) {
  const found = await find(props);
  if (!found) notFound();
  const { course, lesson, prev, next } = found, key = `${course.slug}/${lesson.slug}`;
  const pro = await hasPro(await currentUser());
  const locked = premiumKeys.has(key) && !pro;
  // the body of a paid lesson is not even loaded for visitors without a plan
  const data = lesson.notes && !locked ? ((await import(`@/lib/data/notes/${course.slug}.json`)).default as Record<string, NotesData>)[lesson.slug] : null;
  const sections: [string, string, ReactNode][] = data || locked ? [] : [
    ["objectives", "Learning objectives", <Objectives key="o" items={lesson.objectives} />],
    ["concept", "Concept", <BigIdea key="c"><T {...lesson.intro} /></BigIdea>],
    ["detail", "Explanation", <div key="d" className="space-y-4"><Points items={lesson.explanation} />{lesson.formula && <Formula tex={lesson.formula} />}</div>],
    ["diagram", "Diagram", <Flow key="f" steps={lesson.flow} />],
  ];
  // longer theory under the short Operating Systems lessons
  const depth = !data && !locked && course.slug === "operating-systems" ? (depthNotes as Record<string, Block[]>)[lesson.slug] : undefined;
  if (depth) sections.push(["depth", "In depth", <Notes key="t" blocks={depth} />]);
  if (data) sections.push(["notes", "Lesson", <Notes key="n" blocks={data.blocks} />]);
  if (lesson.code) sections.push(["code", "Code example", <div key="x" className="overflow-hidden rounded-xl bg-ink text-ink-fg">
    <div className="flex items-center justify-between px-4 py-2 text-xs text-ink-muted"><span>{lesson.code.language}</span><CopyButton text={lesson.code.source} className="text-fg" /></div>
    <pre className="overflow-x-auto px-4 pb-4 text-sm"><code>{lesson.code.source}</code></pre>
    <div className="border-t border-white/10 px-4 py-3"><p className="text-xs text-ink-muted">Expected output</p><pre className="overflow-x-auto text-sm">{lesson.code.output}</pre></div></div>]);
  if (locked) sections.push(["locked", "Unlock this lesson", <div key="l" className="space-y-4 text-center"><Mascot pose="stones" size={130} />
    <p>{lesson.intro.en}</p><p className="font-bold">This lesson and its quiz are part of the paid plans.</p>
    <div className="flex flex-wrap justify-center gap-2"><Button asChild><Link href="/pricing">See plans</Link></Button><Button asChild variant="outline"><Link href={`/login?next=/learn/${key}`}>I already have a plan</Link></Button></div></div>]);
  if (!locked && (lesson.visualizer || (lesson.code && lesson.code.language !== "sql"))) sections.push(["experiment", "Interactive experiment", <div key="e" className="space-y-4">
    {lesson.visualizer && <Card className="p-4"><h3 className="mb-3 font-medium">{visualizers[lesson.visualizer].title}</h3><Visualizer id={lesson.visualizer} /></Card>}
    {lesson.code && lesson.code.language !== "sql" && <Experiment key={key} language={lesson.code.language} source={lesson.code.source} />}</div>]);
  if (data?.quiz.length) sections.push(["quiz", "Quick knowledge check", <QuizBox key={key} quiz={{ id: lesson.slug, questions: data.quiz }} lessonKey={key} />]);
  if (!data && !locked) sections.push(
    ["mistakes", "Common mistakes", <Mistakes key="m" items={lesson.mistakes} />],
    ["quiz", "Quick knowledge check", <QuizBox key={key} quiz={lesson.quiz} lessonKey={key} />],
    ["practice", "Practice exercises", <Practice key="p" items={lesson.practice} />],
  );
  return (
    <div className="mx-auto grid max-w-7xl gap-8 px-4 py-6 sm:px-6 lg:grid-cols-[240px_minmax(0,1fr)] xl:grid-cols-[240px_minmax(0,1fr)_190px]">
      <RecordVisit lessonKey={key} />
      <LessonSidebar course={course.slug} title={course.title} current={lesson.slug} modules={course.modules.map((m) => ({ title: m.title, lessons: m.lessons.map(({ slug, title, minutes }) => ({ slug, title, minutes, locked: !pro && premiumKeys.has(`${course.slug}/${slug}`) })) }))} />
      <article className="min-w-0 space-y-6">
        <header className="relative space-y-3 overflow-hidden rounded-3xl border border-border bg-accent-soft p-5 sm:p-7 sm:pr-36"><Mascot pose="highlight" size={110} className="absolute! right-4 bottom-3 hidden! sm:inline-block!" /><p className="text-sm text-muted">{course.title} · {lesson.minutes} min</p><h1 className="text-3xl font-semibold tracking-tight">{lesson.title}</h1><LessonActions lessonKey={key} /></header>
        {sections.map(([id, title, body]) => id === "notes" || id === "depth" ? <section key={id} id={id} className="scroll-mt-20"><h2 className={id === "depth" ? "mb-3 text-2xl" : "sr-only"}>{title}</h2>{body}</section>
          : <Panel key={id} id={id} title={title} {...looks[id]}>{body}</Panel>)}
        <nav aria-label="Lesson navigation" className="flex flex-wrap justify-between gap-3 border-t border-border pt-6">
          {prev ? <Button asChild variant="outline"><Link href={`/learn/${course.slug}/${prev.slug}`}><ArrowLeft />{prev.title}</Link></Button> : <span />}
          {next ? <Button asChild><Link href={`/learn/${course.slug}/${next.slug}`}>Next: {next.title}<ArrowRight /></Link></Button> : <Button asChild><Link href={`/courses/${course.slug}`}>Back to course</Link></Button>}
        </nav>
      </article>
      <aside className="hidden xl:block"><nav aria-label="On this page" className="thin-scroll sticky top-20 max-h-[calc(100vh-6rem)] overflow-auto rounded-3xl border border-border bg-surface p-4 text-sm"><p className="mb-2 font-medium">On this page</p>
        <ul className="space-y-1.5 text-muted">{(data ? [...headingsOf(data.blocks), ...sections.filter(([id]) => id !== "notes")] : sections).map(([id, title]) => <li key={id}><a href={`#${id}`} className="hover:text-fg">{title}</a></li>)}</ul></nav></aside>
    </div>
  );
}
