import type { Metadata } from "next";
import { Container, PageHeader } from "@/components/shared/section";
import { Button } from "@/components/ui/button";
import { Card, Input } from "@/components/ui/primitives";
import { collections } from "@/lib/server/db";
import { requireAdmin } from "@/lib/server/session";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };
const date = (ms: number) => new Date(ms).toLocaleDateString("en-GB", { dateStyle: "medium", timeZone: "Asia/Dhaka" });
const lessonsDone = (json?: string) => { try { return Object.keys(JSON.parse(json ?? "{}").completed ?? {}).length; } catch { return 0; } };

export default async function Admin({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await requireAdmin();
  const needle = (await searchParams).q?.trim().toLowerCase() ?? "";
  const db = await collections();
  const [everyone, attempts] = await Promise.all([db.users.find().sort({ created: -1 }).toArray(), db.attempts.find().toArray()]);
  const finished = attempts.filter((a) => a.finished);
  const users = everyone.filter((u) => `${u.name} ${u.email}`.toLowerCase().includes(needle)).slice(0, 100);
  const stats = [["Users", everyone.length], ["Exams taken", finished.length], ["Certificates earned", finished.filter((a) => a.passed).length]];
  return (
    <><PageHeader title="Admin panel">Users and their progress.</PageHeader>
      <Container className="space-y-6 py-8">
        <div className="grid gap-4 sm:grid-cols-3">{stats.map(([k, v]) => <Card key={k} className="p-4"><p className="text-sm text-muted">{k}</p><p className="text-2xl font-extrabold">{v}</p></Card>)}</div>
        <Card className="space-y-3 p-5"><form className="flex gap-2"><Input name="q" defaultValue={needle} placeholder="Search name or email" aria-label="Search users" className="flex-1" /><Button type="submit">Search</Button></form>
          <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr><th className="py-2">User</th><th>Joined</th><th>Lessons done</th><th>Certificates</th></tr></thead>
            <tbody>{users.map((u) => <tr key={u._id} className="border-t border-border"><td className="py-2">{u.name}{u.role === "admin" && " (admin)"}<br /><span className="text-muted">{u.email}</span></td><td>{date(u.created)}</td><td>{lessonsDone(u.progress)}</td><td>{finished.filter((a) => a.userId === u._id && a.passed).length}</td></tr>)}</tbody></table></div>
        </Card>
      </Container></>
  );
}
