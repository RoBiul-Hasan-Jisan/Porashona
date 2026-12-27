// npm run demo — the dev server with one-click demo accounts, even when Firebase is configured.
// Demo data stays in memory, so your real database and Firebase users are not touched.
import { spawn } from "node:child_process";
import { createRequire } from "node:module";

const next = createRequire(import.meta.url).resolve("next/dist/bin/next");
spawn(process.execPath, [next, "dev", ...process.argv.slice(2)], { stdio: "inherit", env: { ...process.env, DEMO_LOGIN: "1" } })
  .on("exit", (code) => process.exit(code ?? 0));
