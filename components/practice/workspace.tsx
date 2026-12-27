"use client";
import dynamic from "next/dynamic";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/primitives";
import { useProgress } from "@/lib/hooks/useProgress";
import { judge } from "@/lib/services/judge";
import type { CodeLanguage, Exercise } from "@/lib/types";

const Runner = dynamic(() => import("@/components/playground/runner").then((m) => m.Runner), { ssr: false, loading: () => <p role="status">Loading editor…</p> });
const starters: Record<string, string> = {
  javascript: "// The problem input is available as the string `input`.\n// Paste the example input into the Standard input box.\nconsole.log(input);\n",
  python: "# Read from standard input and print your answer\n",
  cpp: "#include <iostream>\nint main() {\n\n}\n",
};
export function Workspace({ exercise }: { exercise: Exercise }) {
  const { progress, recordExercise } = useProgress();
  const [language, setLanguage] = useState<CodeLanguage>(exercise.language === "any" ? "javascript" : exercise.language);
  const [message, setMessage] = useState(""), solved = !!progress.solved[exercise.id];
  return (
    <div className="space-y-3">
      {exercise.language === "any" && <Select className="w-44" label="Language" value={language} onChange={(v) => setLanguage(v as CodeLanguage)} options={[["javascript", "JavaScript"], ["python", "Python"], ["cpp", "C++"]]} />}
      <Runner key={language} initialLanguage={language} initialSource={starters[language] ?? ""} height="320px" onRun={() => recordExercise(exercise.id, "ran")} />
      <div className="flex flex-wrap gap-2">
        <Button variant={solved ? "outline" : "default"} onClick={() => recordExercise(exercise.id, solved ? "unsolved" : "solved")}>{solved ? "Unmark solved" : "Mark as solved (self-checked)"}</Button>
        <Button variant="outline" onClick={async () => setMessage((await judge.submit({ exercise: exercise.id, language, source: "" })).message)}>Submit to judge</Button>
      </div>
      {message && <p role="status" className="text-sm text-warn">{message}</p>}
      <p className="text-xs text-muted">Compare your output with the example yourself. There is no automatic grading yet.</p>
    </div>
  );
}
