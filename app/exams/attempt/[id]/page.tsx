import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExamForm } from "@/components/account/exam";
import { Mascot } from "@/components/shared/mascot";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/primitives";
import { getCourse } from "@/lib/data/courses";
import { deadline, getAttempt, questionsOf } from "@/lib/server/exams";
import { requireUser } from "@/lib/server/session";

export const metadata: Metadata = { title: "Exam", robots: { index: false } };
export default async function AttemptPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params, user = await requireUser(`/exams/attempt/${id}`), a = await getAttempt(id);
  if (!a || a.userId !== user._id) notFound();
  const title = getCourse(a.course)?.title, questions = questionsOf(a), left = Math.round((deadline(a) - Date.now()) / 1000);
  if (!a.finished && left > 0) return <div className="mx-auto max-w-2xl px-4 py-8"><h1 className="text-2xl">{title} exam</h1>
    <ExamForm attempt={id} secondsLeft={left} questions={questions.map(({ id, prompt, options }) => ({ id, prompt, options }))} /></div>;
  return (
    <div className="mx-auto max-w-md px-4 py-12 text-center"><Mascot pose={a.passed ? "trophy" : "think"} size={160} /><Card className="space-y-4 p-6">
      <h1 className="text-2xl">{a.passed ? "You passed!" : a.finished ? "Not passed this time" : "Time ran out"}</h1>
      <p>{title}: {a.score ?? 0} of {questions.length}</p>
      <Button asChild><Link href={a.passed ? `/certificate/${a._id}` : `/exams/${a.course}`}>{a.passed ? "View certificate" : "Try again"}</Link></Button>
    </Card></div>
  );
}
