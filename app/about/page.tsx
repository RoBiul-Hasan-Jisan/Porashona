import { Info } from "lucide-react";
import type { Metadata } from "next";
import { Mascot } from "@/components/shared/mascot";
import { Card } from "@/components/ui/primitives";
import { T } from "@/components/shared/language";
import { Container, PageHeader } from "@/components/shared/section";

export const metadata: Metadata = { title: "About" };
export default function About() {
  return (
    <><PageHeader title="About Porashona CSE">Don&apos;t just watch. Understand. Experiment. Code. Build.</PageHeader>
      <Container className="max-w-3xl space-y-5 py-10">
        <Card className="flex flex-col items-center gap-5 p-6 sm:flex-row"><Mascot pose="wave" size={120} />
          <p className="text-lg leading-relaxed"><T en="Many CSE topics are hard because they are about things that move: a queue, a scheduler, a model being trained. Here you change the inputs and watch what happens." bn="CSE-র অনেক বিষয় কঠিন লাগে কারণ সেগুলো চলমান জিনিস নিয়ে: queue, scheduler, model training। এখানে আপনি নিজে input বদলে কী ঘটে তা দেখতে পারেন।" /></p></Card>
        <Card className="p-6"><h2 className="mb-2 text-xl">Language</h2><p>Code and technical terms stay in English. Key ideas are also explained in Bangla; use the switcher in the header. Detailed lesson text is currently English only.</p></Card>
        <Card className="p-6"><h2 className="mb-3 text-xl">Honest status</h2>
          <ul className="space-y-2">{["Lessons are drafts awaiting review.", "Topics marked “planned” do not have lessons yet.", "Progress stays in your browser unless you sign in.", "There is no online judge. Non-JavaScript code needs a configured sandbox."].map((s) => <li key={s} className="flex gap-3 rounded-2xl bg-surface-2 p-3"><Info aria-hidden className="mt-0.5 size-5 shrink-0 text-primary" />{s}</li>)}</ul></Card>
      </Container></>
  );
}
