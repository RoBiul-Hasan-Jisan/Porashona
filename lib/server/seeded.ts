/* `npm run seed` saves the demo password here so the sign-in page can list the accounts during development. */
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const file = () => join(process.cwd(), "demo-accounts.json"); // git-ignored
export const saveSeeded = (password: string) => writeFileSync(file(), JSON.stringify({ password }));
export const forgetSeeded = () => rmSync(file(), { force: true });
/** Never in production: this hands the password to whoever opens the page. */
export function seededPassword(): string | null {
  if (process.env.NODE_ENV === "production" || !existsSync(file())) return null;
  try { return JSON.parse(readFileSync(file(), "utf8")).password ?? null; } catch { return null; }
}
