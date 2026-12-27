import type { Metadata } from "next";
import Link from "next/link";
import { removeMemberAction } from "@/app/actions";
import { JoinForm, LogoutButton } from "@/components/account/forms";
import { Container, PageHeader } from "@/components/shared/section";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/primitives";
import { accessUntil, members, teamOf } from "@/lib/server/billing";
import { attemptsOf } from "@/lib/server/exams";
import { requireUser } from "@/lib/server/session";
import { getCourse } from "@/lib/data/courses";

export const metadata: Metadata = { title: "My account", robots: { index: false } };
const date = (ms: number) => new Date(ms).toLocaleDateString("en-GB", { dateStyle: "medium", timeZone: "Asia/Dhaka" });
const lessonsDone = (json: string | null) => { try { return Object.keys(JSON.parse(json ?? "{}").completed ?? {}).length; } catch { return 0; } };

export default async function Account({ searchParams }: { searchParams: Promise<{ paid?: string }> }) {
  const user = await requireUser(), { paid } = await searchParams;
  const team = await teamOf(user), until = accessUntil(user, team), owner = team?.ownerId === user._id, list = owner ? await members(team!) : [];
  const done = (await attemptsOf(user._id)).filter((a) => a.finished);
  return (
    <><PageHeader title={user.name}>{user.email}</PageHeader>
      <Container className="max-w-3xl space-y-6 py-8">
        {paid && <p role="status" className="rounded-2xl bg-ok/15 p-4 font-bold text-ok">Your plan is active. Happy studying.</p>}
        <Card className="space-y-3 p-6"><h2 className="text-lg">Plan</h2>
          <p>{until > Date.now() ? `Pro until ${date(until)}${team && !owner ? " through your coaching centre" : ""}.` : user.role === "admin" ? "Admin: everything is unlocked." : "Free plan."}</p>
          <div className="flex flex-wrap gap-2"><Button asChild><Link href="/pricing">{until > Date.now() ? "Renew or change" : "Upgrade"}</Link></Button>
            <Button asChild variant="outline"><Link href="/dashboard">Progress</Link></Button>
            {user.role === "admin" && <Button asChild variant="outline"><Link href="/admin">Admin panel</Link></Button>}<LogoutButton /></div>
          {!owner && !team && <JoinForm />}
        </Card>
        {owner && team && <Card className="space-y-3 p-6"><h2 className="text-lg">Your coaching centre</h2>
          <p>Join code <code className="rounded-lg bg-accent-soft px-2 py-1 text-lg font-extrabold text-primary">{team.code}</code> · {list.length} of {team.seats} seats used · {team.expires > Date.now() ? `active until ${date(team.expires)}` : "expired"}</p>
          {list.length === 0 ? <p className="text-sm text-muted">Share the code. Students create an account, then enter it on their account page.</p> :
            <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr><th className="py-2">Student</th><th>Lessons done</th><th>Exams passed</th><th>Best score</th><th /></tr></thead>
              <tbody>{list.map((m) => <tr key={m.id} className="border-t border-border"><td className="py-2">{m.name}<br /><span className="text-muted">{m.email}</span></td><td>{lessonsDone(m.progress)}</td><td>{m.passed}</td><td>{m.best === null ? "–" : `${m.best}%`}</td>
                <td><form action={removeMemberAction}><input type="hidden" name="id" value={m.id} /><Button type="submit" size="sm" variant="ghost">Remove</Button></form></td></tr>)}</tbody></table></div>}
        </Card>}
        <Card className="space-y-2 p-6"><h2 className="text-lg">Exam results</h2>
          {done.length === 0 ? <p className="text-sm text-muted">No exams yet. <Link className="text-primary underline" href="/exams">See the exams</Link>.</p> :
            <ul>{done.map((a) => <li key={a._id} className="flex flex-wrap justify-between gap-2 border-t border-border py-2 text-sm"><span>{getCourse(a.course)?.title} · {a.score}/{a.questions.length} · {date(a.finished!)}</span>
              {a.passed ? <Link className="font-bold text-primary underline" href={`/certificate/${a._id}`}>Certificate</Link> : <span className="text-muted">Not passed</span>}</li>)}</ul>}
        </Card>
      </Container></>
  );
}
