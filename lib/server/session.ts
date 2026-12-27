import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { demoMode, ensureDemo } from "./demo";
import { firebaseAuth, firebaseReady } from "./firebase-admin";
import { findUser, upsertUser, type User } from "./users";

const COOKIE = "porashona_session";
const DEMO_COOKIE = "porashona_demo";
const DAYS = 14; // the longest Firebase allows for a session cookie

export const currentUser = cache(async (): Promise<User | null> => {
  if (demoMode()) {
    await ensureDemo(); // every database read goes through here first, so this also sets up the in-memory data
    const key = (await cookies()).get(DEMO_COOKIE)?.value;
    return key ? findUser(`demo-${key}`) : null;
  }
  const cookie = (await cookies()).get(COOKIE)?.value;
  if (!cookie || !firebaseReady()) return null;
  // "true" also rejects disabled accounts and sessions from before a password change
  const token = await firebaseAuth().verifySessionCookie(cookie, true).catch(() => null);
  return token ? findUser(token.uid) : null;
});
export async function requireUser(next = "/account") {
  return (await currentUser()) ?? redirect(`/login?next=${encodeURIComponent(next)}`);
}
export async function requireAdmin() {
  const user = await requireUser("/admin");
  return user.role === "admin" ? user : redirect("/account");
}
/** Swaps a fresh Firebase ID token for an http-only session cookie. */
export async function signIn(idToken: string, name?: string) {
  const auth = firebaseAuth();
  const token = await auth.verifyIdToken(idToken, true);
  // an old token that leaked somewhere cannot be turned into a new session
  if (!token.email || Date.now() / 1000 - token.auth_time > 300) throw new Error("Sign in again.");
  const maxAge = DAYS * 86400;
  const session = await auth.createSessionCookie(idToken, { expiresIn: maxAge * 1000 });
  await upsertUser(token.uid, token.email, name || token.name);
  const secure = (await headers()).get("x-forwarded-proto") === "https";
  (await cookies()).set(COOKIE, session, { httpOnly: true, sameSite: "lax", secure, path: "/", maxAge });
}
export async function signOut() {
  const jar = await cookies();
  jar.delete(COOKIE);
  jar.delete(DEMO_COOKIE);
}
export async function demoSignIn(key: string) {
  if (!demoMode()) throw new Error("Demo accounts are off.");
  await ensureDemo();
  if (!(await findUser(`demo-${key}`))) throw new Error("Unknown demo account.");
  (await cookies()).set(DEMO_COOKIE, key, { httpOnly: true, sameSite: "lax", path: "/" });
}
