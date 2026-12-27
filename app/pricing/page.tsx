import { Check } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Mascot } from "@/components/shared/mascot";
import { Container, PageHeader } from "@/components/shared/section";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/primitives";
import { premiumKeys } from "@/lib/access";
import { courses, lessonCount } from "@/lib/data/courses";
import { FREE_FEATURES, PLANS, PRO_FEATURES } from "@/lib/plans";

export const metadata: Metadata = { title: "Pricing", description: "Study CSE free, or unlock every lesson, timed exams and certificates." };
const List = ({ items }: { items: readonly string[] }) => <ul className="mt-4 space-y-2 text-sm">{items.map((i) => <li key={i} className="flex gap-2"><Check aria-hidden className="mt-0.5 size-4 shrink-0 text-ok" />{i}</li>)}</ul>;
const faq = [
  ["Can I study without paying?", "Yes. The free plan stays free, and you need no card to create an account."],
  ["Does a plan renew by itself?", "No. You pay for a period and renew when you want. Renewing early adds time to what is left."],
  ["How does a coaching centre plan work?", "The teacher buys it, gets a join code and shares it. Students join with that code, and the teacher sees their results."],
  ["Are the certificates accredited?", "No. They show that you passed a Porashona course exam. They are not an academic qualification."],
];
export default function Pricing() {
  return (
    <>
      <PageHeader title="Simple plans for CSE students">{lessonCount} lessons across {courses.length} courses. {premiumKeys.size} of them, plus exams and certificates, are in the paid plans.</PageHeader>
      <Container className="space-y-12 py-10">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="flex flex-col p-6"><h2 className="text-lg">Free</h2><p className="mt-2 text-3xl font-extrabold">৳0</p><List items={FREE_FEATURES} /><Button asChild variant="outline" className="mt-auto"><Link href="/signup">Start free</Link></Button></Card>
          {PLANS.map((p) => (
            <Card key={p.id} className={p.id === "yearly" ? "flex flex-col border-2 border-primary p-6" : "flex flex-col p-6"}>
              <h2 className="text-lg">{p.name}</h2><p className="mt-2 text-3xl font-extrabold">৳{p.price}<span className="text-sm text-muted"> / {p.days > 31 ? "year" : "month"}</span></p>
              <p className="mt-1 text-sm text-muted">{p.blurb}</p>
              <List items={p.seats ? [`Pro for ${p.seats} students`, "Join code for your class", "See lesson and exam results"] : PRO_FEATURES} />
              <div className="mt-6 flex-1 content-end"><Button asChild className="w-full"><Link href={`/checkout/${p.id}`}>Choose {p.name}</Link></Button></div>
            </Card>))}
        </div>
        <div className="grid items-start gap-6 md:grid-cols-[auto_1fr]"><Mascot pose="detective" size={160} />
          <div className="space-y-3">{faq.map(([q, a]) => <details key={q} className="rounded-2xl border border-border bg-surface p-4"><summary className="cursor-pointer font-bold">{q}</summary><p className="mt-2 text-sm text-muted">{a}</p></details>)}</div></div>
      </Container>
    </>
  );
}
