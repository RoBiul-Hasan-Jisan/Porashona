"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { planById } from "@/lib/plans";
import { activate, hasPro, joinTeam, mockPaymentsOn, removeMember } from "@/lib/server/billing";
import { collections } from "@/lib/server/db";
import { startAttempt, submitAttempt } from "@/lib/server/exams";
import { demoSignIn, requireAdmin, requireUser, signIn, signOut } from "@/lib/server/session";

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

export async function payAction(f: FormData) {
  const plan = planById(text(f, "plan"));
  if (!plan) redirect("/pricing");
  const user = await requireUser(`/checkout/${plan.id}`);
  if (!mockPaymentsOn()) redirect("/pricing");
  await activate(user._id, plan.id, "mock");
  redirect("/account?paid=1");
}
export async function joinAction(_: FormState, f: FormData): Promise<FormState> {
  const user = await requireUser();
  try { await joinTeam(user, text(f, "code")); } catch (e) { return { error: (e as Error).message }; }
  revalidatePath("/account");
  return {};
}
export async function removeMemberAction(f: FormData) {
  const user = await requireUser();
  await removeMember(user._id, text(f, "id"));
  revalidatePath("/account");
}
export async function startExamAction(f: FormData) {
  const course = text(f, "course"), user = await requireUser(`/exams/${course}`);
  if (!(await hasPro(user))) redirect("/pricing");
  redirect(`/exams/attempt/${await startAttempt(user._id, course)}`);
}
export async function submitExamAction(f: FormData) {
  const user = await requireUser("/exams"), id = text(f, "attempt");
  const answers = Object.fromEntries([...f.entries()].filter(([k]) => k.startsWith("q:")).map(([k, v]) => [k.slice(2), Number(v)]));
  await submitAttempt(user._id, id, answers);
  redirect(`/exams/attempt/${id}`);
}
export async function adminAction(f: FormData) {
  await requireAdmin();
  const id = text(f, "id");
  if (text(f, "do") === "grant") await activate(id, "monthly", "admin");
  if (text(f, "do") === "revoke") {
    const { users, teams } = await collections();
    await users.updateOne({ _id: id }, { $set: { proUntil: 0 } });
    await teams.updateOne({ ownerId: id }, { $set: { expires: 0 } });
    await teams.updateMany({ members: id }, { $pull: { members: id } });
  }
  revalidatePath("/admin");
}
