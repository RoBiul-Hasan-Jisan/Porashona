"use client";
import Link from "next/link";
import { useActionState, useState, useTransition, type FormEvent } from "react";
import { joinAction, logoutAction, sessionAction } from "@/app/actions";
import { authMessage, emailAuth, firebaseConfigured, resetPassword } from "@/lib/firebase-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/primitives";
import { forgetLocalProgress } from "./sync";

const label = "flex flex-col gap-1 text-sm font-bold";
export function AuthForm({ mode, next }: { mode: "login" | "signup"; next: string }) {
  const [busy, start] = useTransition(), [message, setMessage] = useState<{ error?: string; note?: string }>({});
  const [email, setEmail] = useState("");
  const other = mode === "login" ? "signup" : "login";
  if (!firebaseConfigured) return <p className="text-sm text-muted">Accounts are not set up yet. Add the Firebase settings from .env.example and restart the server.</p>;

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget), value = (k: string) => String(f.get(k) ?? "");
    start(async () => {
      setMessage({});
      let token: string;
      try { token = await emailAuth(mode, value("name").trim(), email.trim(), value("password")); }
      catch (err) { setMessage({ error: authMessage(err) }); return; }
      const result = await sessionAction(token, value("name"), next);
      if (result?.error) setMessage({ error: result.error });
    });
  };
  const forgot = () => start(async () => {
    if (!email.trim()) return setMessage({ error: "Enter your email first." });
    try { await resetPassword(email.trim()); } catch { /* do not reveal which emails have accounts */ }
    setMessage({ note: "If that email has an account, a reset link is on its way." });
  });
  return (
    <form onSubmit={submit} className="space-y-4">
      {mode === "signup" && <label className={label}>Name<Input name="name" required minLength={2} maxLength={60} autoComplete="name" /></label>}
      <label className={label}>Email<Input name="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
      <label className={label}>Password<Input name="password" type="password" required minLength={mode === "signup" ? 8 : 1} autoComplete={mode === "signup" ? "new-password" : "current-password"} /></label>
      {message.error && <p role="alert" className="text-sm text-bad">{message.error}</p>}
      {message.note && <p role="status" className="text-sm text-ok">{message.note}</p>}
      <Button type="submit" disabled={busy} className="w-full">{mode === "signup" ? "Create account" : "Sign in"}</Button>
      {mode === "login" && <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={forgot} className="w-full">Forgot password?</Button>}
      <p className="text-center text-sm text-muted">{mode === "login" ? "New here? " : "Already registered? "}<Link className="font-bold text-primary underline" href={`/${other}?next=${encodeURIComponent(next)}`}>{mode === "login" ? "Create an account" : "Sign in"}</Link></p>
    </form>
  );
}
export function JoinForm() {
  const [state, action, busy] = useActionState(joinAction, {});
  return (
    <form action={action} className="flex flex-wrap items-end gap-2">
      <label className={label}>Coaching centre join code<Input name="code" required maxLength={8} className="uppercase" /></label>
      <Button type="submit" disabled={busy}>Join</Button>
      {state.error && <p role="alert" className="w-full text-sm text-bad">{state.error}</p>}
    </form>
  );
}
export const LogoutButton = () => <form action={logoutAction} onSubmit={forgetLocalProgress}><Button type="submit" variant="outline">Sign out</Button></form>;
