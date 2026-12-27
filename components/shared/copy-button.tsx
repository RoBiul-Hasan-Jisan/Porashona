"use client";
import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export function CopyButton({ text, className }: { text: string; className?: string }) {
  const [state, set] = useState<"idle" | "ok" | "fail">("idle");
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); set("ok"); } catch { set("fail"); }
    setTimeout(() => set("idle"), 1500);
  };
  return <Button variant="outline" size="sm" className={className} onClick={copy}>{state === "ok" ? <Check /> : <Copy />}{state === "ok" ? "Copied" : state === "fail" ? "Copy blocked" : "Copy"}</Button>;
}
