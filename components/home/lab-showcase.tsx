"use client";
import Link from "next/link";
import { useState } from "react";
import { Card } from "@/components/ui/primitives";
import { Visualizer } from "@/components/visualizers";
import { visualizers } from "@/components/visualizers/catalog";
import type { VisualizerId } from "@/lib/types";
import { cn } from "@/lib/utils/cn";

const tabs: VisualizerId[] = ["scheduling", "graph", "regression", "paging"];
export function LabShowcase() {
  const [id, setId] = useState<VisualizerId>("graph");
  return (
    <Card className="overflow-hidden">
      <div role="tablist" className="flex flex-wrap gap-1 border-b border-border p-2">{tabs.map((t) => <button key={t} role="tab" aria-selected={t === id} onClick={() => setId(t)} className={cn("cursor-pointer rounded-md px-3 py-1.5 text-sm", t === id ? "bg-accent-soft font-medium text-primary" : "text-muted hover:bg-surface-2")}>{visualizers[t].title}</button>)}</div>
      <div role="tabpanel" className="p-4 sm:p-6"><Visualizer key={id} id={id} /><Link className="mt-4 inline-block text-sm text-primary underline" href={`/learn/${visualizers[id].lesson}`}>Read the lesson behind this</Link></div>
    </Card>
  );
}
