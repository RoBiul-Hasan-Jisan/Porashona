"use client";
import { useState } from "react";
import { L } from "@/components/shared/language";
import { Button } from "@/components/ui/button";
import { useProgress } from "@/lib/hooks/useProgress";
import type { Quiz } from "@/lib/types";
import { cn } from "@/lib/utils/cn";

export function QuizBox({ quiz, lessonKey }: { quiz: Quiz; lessonKey: string }) {
  const [picked, setPicked] = useState<Record<string, number>>({});
  const { saveQuiz } = useProgress();
  const answered = Object.keys(picked).length, correct = quiz.questions.filter((q) => picked[q.id] === q.answer).length;
  const pick = (id: string, i: number) => {
    const next = { ...picked, [id]: i };
    setPicked(next);
    if (Object.keys(next).length === quiz.questions.length) saveQuiz(lessonKey, Math.round((quiz.questions.filter((q) => next[q.id] === q.answer).length / quiz.questions.length) * 100));
  };
  return (
    <div className="space-y-4">
      {quiz.questions.map((q, n) => { const choice = picked[q.id], done = choice !== undefined; return (
        <fieldset key={q.id} className="min-w-0 rounded-2xl bg-surface-2 p-4"><legend className="sr-only">Question {n + 1}</legend>
          <p className="mb-3 font-bold"><span className="mr-2 rounded-full bg-accent-soft px-2.5 py-0.5 text-sm text-primary">{n + 1}/{quiz.questions.length}</span>{q.prompt}</p>
          <div className="grid gap-2">{q.options.map((o, i) => { const right = done && i === q.answer, wrong = choice === i && i !== q.answer; return (
            <button key={o} type="button" disabled={done} onClick={() => pick(q.id, i)} className={cn("flex cursor-pointer items-center gap-3 rounded-2xl border-2 border-border bg-surface px-3 py-2.5 text-left enabled:hover:border-primary disabled:cursor-default", right && "border-ok bg-ok/12", wrong && "border-bad bg-bad/12")}>
              <span aria-hidden className={cn("grid size-7 shrink-0 place-items-center rounded-full bg-accent-soft text-sm font-extrabold text-primary", right && "bg-ok text-bg", wrong && "bg-bad text-bg")}>{right ? "✓" : wrong ? "✗" : String.fromCharCode(65 + i)}</span>
              <span>{o}</span>{(right || wrong) && <span className="sr-only">{right ? "correct answer" : "your answer, wrong"}</span>}</button>
          ); })}</div>
          {done && <p role="status" className={cn("mt-3 rounded-xl p-3 text-sm", choice === q.answer ? "bg-ok/12" : "bg-bad/12")}><b className={choice === q.answer ? "text-ok" : "text-bad"}>{choice === q.answer ? <L en="Correct." bn="সঠিক।" /> : <L en="Not quite." bn="ঠিক হয়নি।" />}</b> {q.explanation}</p>}
        </fieldset>); })}
      {answered === quiz.questions.length && <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-accent-soft p-4"><p className="text-lg font-extrabold"><L en="Score" bn="স্কোর" />: {correct} / {quiz.questions.length}</p><Button size="sm" variant="outline" onClick={() => setPicked({})}><L en="Try again" bn="আবার চেষ্টা করুন" /></Button></div>}
    </div>
  );
}
