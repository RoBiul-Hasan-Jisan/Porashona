import type { Metadata } from "next";
import Link from "next/link";
import { LogoutButton } from "@/components/account/forms";
import { Container, PageHeader } from "@/components/shared/section";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/primitives";
import { attemptsOf } from "@/lib/server/exams";
import { requireUser } from "@/lib/server/session";
import { getCourse } from "@/lib/data/courses";

export const metadata: Metadata = { title: "My account", robots: { index: false } };
const date = (ms: number) => new Date(ms).toLocaleDateString("en-GB", { dateStyle: "medium", timeZone: "Asia/Dhaka" });

export default async function Account() {
  const user = await requireUser(), done = (await attemptsOf(user._id)).filter((a) => a.finished);
  return (
    <><PageHeader title={user.name}>{user.email}</PageHeader>
      <Container className="max-w-3xl space-y-6 py-8">
        <Card className="flex flex-wrap gap-2 p-6">
          <Button asChild><Link href="/dashboard">Progress</Link></Button>
          {user.role === "admin" && <Button asChild variant="outline"><Link href="/admin">Admin panel</Link></Button>}<LogoutButton />
        </Card>
        <Card className="space-y-2 p-6"><h2 className="text-lg">Exam results</h2>
          {done.length === 0 ? <p className="text-sm text-muted">No exams yet. <Link className="text-primary underline" href="/exams">See the exams</Link>.</p> :
            <ul>{done.map((a) => <li key={a._id} className="flex flex-wrap justify-between gap-2 border-t border-border py-2 text-sm"><span>{getCourse(a.course)?.title} · {a.score}/{a.questions.length} · {date(a.finished!)}</span>
              {a.passed ? <Link className="font-bold text-primary underline" href={`/certificate/${a._id}`}>Certificate</Link> : <span className="text-muted">Not passed</span>}</li>)}</ul>}
        </Card>
      </Container></>
  );
}
