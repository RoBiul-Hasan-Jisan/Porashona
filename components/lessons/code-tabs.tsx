"use client";
import { useState } from "react";
import { CopyButton } from "@/components/shared/copy-button";
import { cn } from "@/lib/utils/cn";

export function CodeTabs({ items }: { items: { lang: string; code: string }[] }) {
  const [at, set] = useState(0), current = items[at] ?? items[0];
  return (
    <div className="overflow-hidden rounded-2xl bg-ink text-ink-fg">
      <div className="flex flex-wrap items-center gap-1 px-3 py-2 text-xs">
        {items.length > 1 ? items.map((x, i) => <button key={x.lang} type="button" aria-pressed={i === at} onClick={() => set(i)} className={cn("cursor-pointer rounded-full px-3 py-1", i === at ? "bg-white/15" : "text-ink-muted")}>{x.lang}</button>)
          : <span className="px-1 text-ink-muted">{current.lang}</span>}
        <CopyButton text={current.code} className="ml-auto text-fg" />
      </div>
      <pre tabIndex={0} className="max-h-[32rem] overflow-auto px-4 pb-4 text-sm font-medium"><code>{current.code}</code></pre>
    </div>
  );
}
