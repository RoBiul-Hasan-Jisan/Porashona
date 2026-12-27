import type { Metadata } from "next";
import { adminAction } from "@/app/actions";
import { Container, PageHeader } from "@/components/shared/section";
import { Button } from "@/components/ui/button";
import { Card, Input } from "@/components/ui/primitives";
import { accessUntil } from "@/lib/server/billing";
import { collections } from "@/lib/server/db";
import { requireAdmin } from "@/lib/server/session";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };
const date = (ms: number) => new Date(ms).toLocaleDateString("en-GB", { dateStyle: "medium", timeZone: "Asia/Dhaka" });

export default async function Admin({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await requireAdmin();
  const q = (await searchParams).q?.trim() ?? "";
  const db = await collections();
  const [everyone, teams, allPayments] = await Promise.all([db.users.find().sort({ created: -1 }).toArray(), db.teams.find().toArray(), db.payments.find().sort({ created: -1 }).toArray()]);
  const untilOf = (u: (typeof everyone)[number]) => accessUntil(u, teams.find((t) => t.ownerId === u._id) ?? teams.find((t) => t.members.includes(u._id)) ?? null);
  const needle = q.toLowerCase();
  const users = everyone.filter((u) => `${u.name} ${u.email}`.toLowerCase().includes(needle)).slice(0, 100);
  const sum = (keep: (method: string) => boolean) => allPayments.filter((p) => keep(p.method)).reduce((s, p) => s + p.amount, 0);
  const emails = new Map(everyone.map((u) => [u._id, u.email]));
  const payments = allPayments.slice(0, 30).map((p) => ({ ...p, email: emails.get(p.userId) ?? "removed user" }));
  const stats = [["Users", everyone.length], ["With paid access", everyone.filter((u) => untilOf(u) > Date.now()).length], ["Real revenue", `৳${sum((m) => m !== "mock" && m !== "admin")}`], ["Test payments", `৳${sum((m) => m === "mock")}`]];
  return (
    <><PageHeader title="Admin panel">Users, access and payments.</PageHeader>
      <Container className="space-y-6 py-8">
        <div className="grid gap-4 sm:grid-cols-4">{stats.map(([k, v]) => <Card key={k} className="p-4"><p className="text-sm text-muted">{k}</p><p className="text-2xl font-extrabold">{v}</p></Card>)}</div>
        <Card className="space-y-3 p-5"><form className="flex gap-2"><Input name="q" defaultValue={q} placeholder="Search name or email" aria-label="Search users" className="flex-1" /><Button type="submit">Search</Button></form>
          <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr><th className="py-2">User</th><th>Joined</th><th>Access</th><th>Actions</th></tr></thead>
            <tbody>{users.map((u) => { const until = untilOf(u); return <tr key={u._id} className="border-t border-border"><td className="py-2">{u.name}{u.role === "admin" && " (admin)"}<br /><span className="text-muted">{u.email}</span></td><td>{date(u.created)}</td><td>{until > Date.now() ? `until ${date(until)}` : "Free"}</td>
              <td><form action={adminAction} className="flex gap-1"><input type="hidden" name="id" value={u._id} /><Button type="submit" size="sm" variant="soft" name="do" value="grant">+30 days</Button><Button type="submit" size="sm" variant="ghost" name="do" value="revoke">Revoke</Button></form></td></tr>; })}</tbody></table></div>
        </Card>
        <Card className="overflow-x-auto p-5"><h2 className="mb-2 text-lg">Latest payments</h2><table className="w-full text-left text-sm"><tbody>{payments.map((p) => <tr key={p._id} className="border-t border-border"><td className="py-2">{p.email}</td><td>{p.plan}</td><td>৳{p.amount}</td><td>{p.method}</td><td>{date(p.created)}</td></tr>)}</tbody></table></Card>
      </Container></>
  );
}
