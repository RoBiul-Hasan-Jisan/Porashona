import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Workspace } from "@/components/practice/workspace";
import { Container } from "@/components/shared/section";
import { Badge } from "@/components/ui/primitives";
import { exercises } from "@/lib/data/exercises";

type Props = { params: Promise<{ id: string }> };
export const generateStaticParams = () => exercises.map((e) => ({ id: e.id }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  return { title: exercises.find((e) => e.id === id)?.title };
}
export default async function ExercisePage({ params }: Props) {
  const { id } = await params, e = exercises.find((x) => x.id === id);
  if (!e) notFound();
  const block = "overflow-x-auto rounded-lg bg-surface-2 p-3 text-sm";
  return (
    <Container className="grid gap-8 py-8 lg:grid-cols-2">
      <article className="min-w-0 space-y-4">
        <Link href="/practice" className="text-sm text-primary underline">All problems</Link>
        <h1 className="text-2xl font-semibold">{e.title}</h1>
        <div className="flex gap-2"><Badge tone={e.difficulty}>{e.difficulty}</Badge><Badge>{e.topic}</Badge></div>
        <p>{e.statement}</p>
        <div><h2 className="font-semibold">Input format</h2><p className="text-sm text-muted">{e.inputFormat}</p></div>
        <div><h2 className="font-semibold">Output format</h2><p className="text-sm text-muted">{e.outputFormat}</p></div>
        <div><h2 className="font-semibold">Constraints</h2><ul className="list-disc pl-5 text-sm text-muted">{e.constraints.map((c) => <li key={c}>{c}</li>)}</ul></div>
        <div className="grid gap-3 sm:grid-cols-2"><div><h2 className="mb-1 font-semibold">Example input</h2><pre className={block}>{e.exampleInput}</pre></div><div><h2 className="mb-1 font-semibold">Example output</h2><pre className={block}>{e.exampleOutput}</pre></div></div>
        <div><h2 className="font-semibold">Explanation</h2><p className="text-sm text-muted">{e.explanation}</p></div>
        {e.lesson && <Link href={`/learn/${e.lesson}`} className="text-sm text-primary underline">Related lesson</Link>}
      </article>
      <div className="min-w-0"><Workspace exercise={e} /></div>
    </Container>
  );
}
