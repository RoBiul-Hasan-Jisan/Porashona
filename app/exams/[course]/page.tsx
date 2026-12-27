import Link from "next/link";
import { notFound } from "next/navigation";
import { startExamAction } from "@/app/actions";
import { Mascot } from "@/components/shared/mascot";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/primitives";
import { hasPro } from "@/lib/server/billing";
import { examList, PASS_PERCENT } from "@/lib/server/exams";
import { currentUser } from "@/lib/server/session";

export default async function ExamIntro({ params }: { params: Promise<{ course: string }> }) {
  const { course } = await params, exam = examList().find((e) => e.course === course);
  if (!exam) notFound();
  const user = await currentUser(), pro = await hasPro(user);
  return (
    <div className="mx-auto max-w-lg px-4 py-12 text-center"><Mascot pose="trophy" size={150} /><Card className="space-y-4 p-6">
      <h1 className="text-2xl">{exam.title} exam</h1>
      <p className="text-muted">{exam.size} questions in {exam.size} minutes. You need {PASS_PERCENT}% to pass. The clock starts when you press Start and keeps running if you leave.</p>
      {pro ? <form action={startExamAction}><input type="hidden" name="course" value={course} /><Button type="submit" size="lg">Start exam</Button></form>
        : <><p className="font-bold">Exams are part of the paid plans.</p><Button asChild size="lg"><Link href={user ? "/pricing" : `/login?next=/exams/${course}`}>{user ? "See plans" : "Sign in"}</Link></Button></>}
    </Card></div>
  );
}
