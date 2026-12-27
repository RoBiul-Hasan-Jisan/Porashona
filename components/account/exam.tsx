"use client";
import { useEffect, useRef, useState } from "react";
import { submitExamAction } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/primitives";

/** Correct answers are never sent here; the server marks the form. */
export function ExamForm({ attempt, secondsLeft, questions }: { attempt: string; secondsLeft: number; questions: { id: string; prompt: string; options: string[] }[] }) {
  const form = useRef<HTMLFormElement>(null), [left, setLeft] = useState(secondsLeft);
  useEffect(() => {
    const end = Date.now() + secondsLeft * 1000;
    const timer = setInterval(() => {
      const s = Math.max(0, Math.round((end - Date.now()) / 1000));
      setLeft(s);
      if (s === 0) { clearInterval(timer); form.current?.requestSubmit(); }
    }, 1000);
    return () => clearInterval(timer);
  }, [secondsLeft]);
  return (
    <form ref={form} action={submitExamAction} className="space-y-4">
      <input type="hidden" name="attempt" value={attempt} />
      <p role="timer" className="sticky top-20 z-10 ml-auto w-fit rounded-full bg-primary px-4 py-2 font-extrabold text-primary-fg">{Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}</p>
      {questions.map((q, n) => <Card key={q.id} className="p-5"><fieldset><legend className="font-bold">{n + 1}. {q.prompt}</legend>
        <div className="mt-3 grid gap-2">{q.options.map((o, i) => <label key={i} className="flex cursor-pointer gap-3 rounded-xl border border-border px-3 py-2 text-sm has-checked:border-primary has-checked:bg-accent-soft"><input type="radio" name={`q:${q.id}`} value={i} />{o}</label>)}</div>
      </fieldset></Card>)}
      <Button type="submit" size="lg">Finish exam</Button>
    </form>
  );
}
