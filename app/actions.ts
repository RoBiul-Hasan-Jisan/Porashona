"use server";
import { redirect } from "next/navigation";
import { startAttempt, submitAttempt } from "@/lib/server/exams";
import { demoSignIn, requireUser, signIn, signOut } from "@/lib/server/session";

export type FormState = { error?: string };
const text = (f: FormData, k: string) => String(f.get(k) ?? "");
/** Only same-site paths, so a crafted link cannot send people elsewhere after sign-in. */
const safeNext = (v: string) => (/^\/(?![/\\])/.test(v) ? v : "/account");

export async function sessionAction(idToken: string, name: string, next: string): Promise<FormState> {
  try {
    if (typeof idToken !== "string" || typeof name !== "string") throw new Error("Bad request.");
    await signIn(idToken, name);
  } catch (e) {
    console.error("Sign-in failed:", e);
    return { error: "Sign-in failed. Check the server settings and try again." };
  }
  redirect(safeNext(String(next)));
}
export async function demoLoginAction(f: FormData) {
  await demoSignIn(text(f, "key"));
  redirect(safeNext(text(f, "next")));
}
export async function logoutAction() { await signOut(); redirect("/"); }

export async function startExamAction(f: FormData) {
  const course = text(f, "course"), user = await requireUser(`/exams/${course}`);
  redirect(`/exams/attempt/${await startAttempt(user._id, course)}`);
}
export async function submitExamAction(f: FormData) {
  const user = await requireUser("/exams"), id = text(f, "attempt");
  const answers = Object.fromEntries([...f.entries()].filter(([k]) => k.startsWith("q:")).map(([k, v]) => [k.slice(2), Number(v)]));
  await submitAttempt(user._id, id, answers);
  redirect(`/exams/attempt/${id}`);
}
