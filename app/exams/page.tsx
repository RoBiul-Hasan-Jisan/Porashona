import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Container, PageHeader } from "@/components/shared/section";
import { Mascot } from "@/components/shared/mascot";
import { Badge, Card } from "@/components/ui/primitives";
import { examList, PASS_PERCENT } from "@/lib/server/exams";

export const metadata: Metadata = { title: "Exams and certificates" };
export default function Exams() {
  return (
    <><PageHeader title="Exams and certificates">Timed multiple-choice exams. Score {PASS_PERCENT}% or more to get a certificate.</PageHeader>
      <Container className="grid gap-4 py-8 sm:grid-cols-2 lg:grid-cols-3">{examList().map((e, i) => (
        <Link key={e.course} href={`/exams/${e.course}`} className="group"><Card className="flex h-full flex-col overflow-hidden group-hover:border-primary">
          <div className="flex items-center justify-between gap-3 bg-accent-soft px-5 py-3"><h2 className="text-lg">{e.title}</h2><Mascot pose={(["trophy", "rocket", "detective", "jump", "papers", "highlight"] as const)[i % 6]} size={72} /></div>
          <div className="flex flex-1 flex-wrap items-center gap-2 p-5 text-sm"><Badge tone="accent">{e.size} questions</Badge><Badge>{e.size} minutes</Badge><Badge tone="Easy">Pass {PASS_PERCENT}%</Badge>
            <span className="mt-2 inline-flex w-full items-center gap-1 font-bold text-primary">Take this exam <ArrowRight aria-hidden className="size-4" /></span></div>
        </Card></Link>))}
      </Container></>
  );
}
