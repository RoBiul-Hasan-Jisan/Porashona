import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

export const firebaseReady = () => !!(process.env.FIREBASE_AUTH_EMULATOR_HOST || (process.env.FIREBASE_PROJECT_ID && process.env.FIREBASE_CLIENT_EMAIL && process.env.FIREBASE_PRIVATE_KEY));

export function firebaseAuth() {
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const app = getApps()[0] ?? initializeApp(process.env.FIREBASE_AUTH_EMULATOR_HOST ? { projectId } : {
    credential: cert({ projectId, clientEmail: process.env.FIREBASE_CLIENT_EMAIL, privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n") }),
  });
  return getAuth(app);
}
