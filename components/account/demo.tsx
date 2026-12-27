import { ArrowRight } from "lucide-react";
import { demoLoginAction } from "@/app/actions";
import { Card } from "@/components/ui/primitives";
import { DEMO_ACCOUNTS } from "@/lib/server/demo";

export function DemoAccounts({ next }: { next: string }) {
  return (
    <Card className="space-y-3 p-5 text-left">
      <div><h2 className="text-lg">Try a demo account</h2><p className="text-sm text-muted">One click, no password. Only on your computer; changes reset when the server restarts.</p></div>
      {DEMO_ACCOUNTS.map((a) => <form key={a.key} action={demoLoginAction}>
        <input type="hidden" name="key" value={a.key} /><input type="hidden" name="next" value={next} />
        <button type="submit" className="flex w-full cursor-pointer items-center gap-3 rounded-2xl border border-border p-3 text-left hover:border-primary hover:bg-accent-soft">
          <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-full bg-primary font-extrabold text-primary-fg">{a.key[0].toUpperCase()}</span>
          <span className="flex-1"><b className="block">{a.name}</b><span className="text-sm text-muted">{a.shows}</span></span><ArrowRight aria-hidden className="size-4 text-muted" />
        </button>
      </form>)}
    </Card>
  );
}
