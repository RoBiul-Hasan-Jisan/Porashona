"use client";
import { Maximize2, Minimize2, Play, RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { CopyButton } from "@/components/shared/copy-button";
import { Button } from "@/components/ui/button";
import { Card, field, Select } from "@/components/ui/primitives";
import { playgroundLanguages, samples } from "@/lib/data/samples";
import { providerFor, type RunResult } from "@/lib/services/execution";
import type { CodeLanguage } from "@/lib/types";
import { cn } from "@/lib/utils/cn";
import { CodeEditor } from "./editor";

export function Runner({ initialLanguage = "javascript", initialSource, height = "420px", onRun }: { initialLanguage?: CodeLanguage; initialSource?: string; height?: string; onRun?: () => void }) {
  const [language, setLanguage] = useState<CodeLanguage>(initialLanguage), [sample, setSample] = useState(0);
  const original = initialSource ?? samples[language]?.[sample]?.source ?? "";
  const [source, setSource] = useState(original), [stdin, setStdin] = useState(""), [result, setResult] = useState<RunResult | null>(null), [running, setRunning] = useState(false), [full, setFull] = useState(false), [theme, setTheme] = useState("auto");
  const monaco = playgroundLanguages.find((l) => l.id === language)?.monaco ?? language;
  useEffect(() => {
    if (!full) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setFull(false);
    document.body.style.overflow = "hidden"; window.addEventListener("keydown", esc);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", esc); };
  }, [full]);
  const load = (l: CodeLanguage, s: number) => { setLanguage(l); setSample(s); setSource(samples[l][s].source); setResult(null); };
  const run = async () => { setRunning(true); setResult(null); setResult(await providerFor(language).run({ language, source, stdin })); setRunning(false); onRun?.(); };
  return (
    <Card className={cn("overflow-hidden", full && "fixed inset-0 z-50 overflow-auto rounded-none")}>
      <div className="flex flex-wrap items-end gap-2 border-b border-border p-3">
        {!initialSource && <>
          <Select label="Language" value={language} onChange={(v) => load(v as CodeLanguage, 0)} options={playgroundLanguages.map((l) => [l.id, l.label] as [string, string])} />
          <Select label="Sample" value={String(sample)} onChange={(v) => load(language, Number(v))} options={samples[language].map((s, i) => [String(i), s.name] as [string, string])} />
        </>}
        <Select label="Editor theme" value={theme} onChange={setTheme} options={[["auto", "Match site"], ["light", "Light"], ["vs-dark", "Dark"]]} />
        <div className="ml-auto flex flex-wrap gap-2">
          <Button size="sm" variant="outline" onClick={() => { setSource(original); setResult(null); }}><RotateCcw />Reset</Button>
          <CopyButton text={source} />
          <Button size="sm" variant="outline" onClick={() => setFull(!full)} aria-pressed={full}>{full ? <Minimize2 /> : <Maximize2 />}{full ? "Exit" : "Full screen"}</Button>
          <Button size="sm" onClick={run} disabled={running}><Play />{running ? "Running…" : "Run"}</Button>
        </div>
      </div>
      <CodeEditor value={source} language={monaco} onChange={setSource} height={full ? "55vh" : height} theme={theme === "auto" ? undefined : (theme as "light" | "vs-dark")} />
      <div className="grid gap-3 border-t border-border p-3 md:grid-cols-[220px_1fr]">
        <label className="flex flex-col gap-1 text-xs font-medium text-muted">Standard input<textarea value={stdin} onChange={(e) => setStdin(e.target.value)} rows={4} className={cn(field, "h-auto py-2 font-mono text-fg")} />
          {language === "javascript" && <span className="font-normal">Read it through the <code>input</code> variable.</span>}</label>
        <div className="min-w-0 rounded-lg bg-ink p-3 text-ink-fg" aria-live="polite">
          <p className="text-xs text-ink-muted">Output{result && ` · ${result.status === "demo" ? "NOT EXECUTED (demo mode)" : `${result.provider} · ${result.status}`}`}</p>
          <pre className="mt-2 max-h-56 min-h-16 overflow-auto text-sm whitespace-pre-wrap">{running ? "Running…" : result ? <>{result.stdout}{result.stderr && <span className="text-[#ffb4bd]">{result.stdout ? "\n" : ""}{result.stderr}</span>}{result.status === "ok" && !result.stdout && !result.stderr && "(no output)"}</> : "Press Run to see output."}</pre>
        </div>
      </div>
      {language !== "javascript" && <p className="border-t border-border px-3 py-2 text-xs text-muted">This language runs only if a sandbox is configured on the server. JavaScript always runs in your browser.</p>}
    </Card>
  );
}
