import { getApps, initializeApp } from "firebase/app";
import { connectAuthEmulator, createUserWithEmailAndPassword, getAuth, inMemoryPersistence, sendPasswordResetEmail, setPersistence, signInWithEmailAndPassword, updateProfile, type Auth } from "firebase/auth";

const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};
export const firebaseConfigured = !!(config.apiKey && config.projectId);

let auth: Auth | undefined;
async function client() {
  if (!auth) {
    auth = getAuth(getApps()[0] ?? initializeApp(config));
    const emulator = process.env.NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR; // local testing only
    if (emulator) connectAuthEmulator(auth, emulator, { disableWarnings: true });
  }
  // the server's cookie is the session, so nothing is kept in browser storage
  await setPersistence(auth, inMemoryPersistence);
  return auth;
}
const MESSAGES: Record<string, string> = {
  "auth/email-already-in-use": "An account with this email already exists.",
  "auth/invalid-credential": "Wrong email or password.",
  "auth/wrong-password": "Wrong email or password.",
  "auth/user-not-found": "Wrong email or password.",
  "auth/weak-password": "Choose a stronger password.",
  "auth/too-many-requests": "Too many attempts. Try again later.",
};
export const authMessage = (e: unknown) => MESSAGES[(e as { code?: string }).code ?? ""] ?? "That did not work. Check your details and try again.";

export async function emailAuth(mode: "login" | "signup", name: string, email: string, password: string): Promise<string> {
  const a = await client();
  if (mode === "login") return (await signInWithEmailAndPassword(a, email, password)).user.getIdToken();
  const { user } = await createUserWithEmailAndPassword(a, email, password);
  await updateProfile(user, { displayName: name });
  return user.getIdToken(true);
}
export const resetPassword = async (email: string) => sendPasswordResetEmail(await client(), email);
