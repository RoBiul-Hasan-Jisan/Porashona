import Link from "next/link";
import { Container } from "@/components/shared/section";
import { Mascot } from "@/components/shared/mascot";

const groups: [string, [string, string][]][] = [
  ["Learn", [["Courses", "/courses"], ["Roadmaps", "/roadmaps"], ["Resources", "/resources"]]],
  ["Do", [["Practice", "/practice"], ["Playground", "/playground"], ["Dashboard", "/dashboard"]]],
  ["Project", [["About", "/about"], ["Suggest or report", "/resources#contribute"]]],
];
export const Footer = () => (
  <footer className="mt-auto border-t border-border bg-surface">
    <Container className="grid gap-8 py-10 sm:grid-cols-4">
      <div>
        <div className="flex items-center gap-3">
          <Mascot pose="wave" size={52} />
          <div><p className="brand-wordmark text-xl font-black text-primary">Porashona</p><p className="mt-1 text-[9px] font-extrabold tracking-[0.2em] text-brand-orange-ink">CSE LEARNING</p></div>
        </div>
        <p className="mt-3 max-w-xs text-sm text-muted">Don&apos;t just watch. Understand. Experiment. Code. Build.</p>
      </div>
      {groups.map(([title, links]) => (
        <nav key={title} aria-label={title}><p className="text-sm font-medium">{title}</p>
          <ul className="mt-2 space-y-1.5 text-sm text-muted">{links.map(([t, h]) => <li key={h}><Link href={h} className="hover:text-fg">{t}</Link></li>)}</ul></nav>
      ))}
    </Container>
  </footer>
);
