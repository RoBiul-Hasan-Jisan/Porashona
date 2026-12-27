"use client";
import { ArrowRight } from "lucide-react";
import { useState, useTransition } from "react";
import { sessionAction } from "@/app/actions";
import { Card } from "@/components/ui/primitives";
import { authMessage, emailAuth } from "@/lib/firebase-client";

const ACCOUNTS = [
  ["pro", "Pro Student", "Every lesson open, progress and a certificate"],
  ["free", "Free Student", "What a visitor sees before paying"],
  ["teacher", "Demo Teacher", "Coaching centre with a student and join code"],
  ["student", "Class Student", "A student inside that centre"],
  ["admin", "Demo Admin", "Admin panel: users, plans and payments"],
] as const;

export function SeededAccounts({ password, next }: { password: string; next: string }) {
  const [busy, start] = useTransition(), [error, setError] = useState("");
  const enter = (email: string) => start(async () => {
    setError("");
    let token: string;
    try { token = await emailAuth("login", "", email, password); } catch (e) { setError(`${authMessage(e)} Run "npm run seed" again.`); return; }
    const result = await sessionAction(token, "", next);
    if (result?.error) setError(result.error);
  });
  return (
    <Card className="mb-4 space-y-3 p-5 text-left">
      <div><h2 className="text-lg">Demo accounts</h2><p className="text-sm text-muted">Click one to sign in. Password for all: <code className="rounded bg-accent-soft px-1.5 py-0.5 font-bold text-primary">{password}</code></p></div>
      {ACCOUNTS.map(([key, name, shows]) => { const email = `${key}@demo.porashona.test`; return (
        <button key={key} type="button" disabled={busy} onClick={() => enter(email)} className="flex w-full cursor-pointer items-center gap-3 rounded-2xl border border-border p-3 text-left hover:border-primary hover:bg-accent-soft disabled:opacity-60">
          <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-full bg-primary font-extrabold text-primary-fg">{name[0]}</span>
          <span className="min-w-0 flex-1"><b className="block">{name}</b><span className="block truncate text-xs text-muted">{email}</span><span className="text-sm text-muted">{shows}</span></span><ArrowRight aria-hidden className="size-4 text-muted" />
        </button>
      ); })}
      {error && <p role="alert" className="text-sm font-bold text-bad">{error}</p>}
      <p className="text-xs text-muted">Shown only during development. Remove them with <code>npm run seed -- --remove</code>.</p>
    </Card>
  );
}
