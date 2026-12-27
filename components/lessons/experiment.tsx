"use client";
import dynamic from "next/dynamic";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { CodeLanguage } from "@/lib/types";

const Runner = dynamic(() => import("@/components/playground/runner").then((m) => m.Runner), { ssr: false, loading: () => <p role="status" className="text-sm text-muted">Loading editor…</p> });
export function Experiment({ language, source }: { language: CodeLanguage; source: string }) {
  const [open, setOpen] = useState(false);
  return open ? <Runner initialLanguage={language} initialSource={source} height="300px" /> :
    <Button variant="soft" onClick={() => setOpen(true)}>Open this example in the editor</Button>;
}
