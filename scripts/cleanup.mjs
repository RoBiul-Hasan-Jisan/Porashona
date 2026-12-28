// npm run cleanup — unzipping an update over a folder leaves old files behind. This removes the ones
// that were removed: paid plans and the overlapping Operating Systems lessons.
import { existsSync, rmSync } from "node:fs";

const old = ["app/pricing", "app/checkout", "lib/plans.ts", "lib/access.ts", "lib/server/billing.ts", "tests/selling.test.ts", "tests/helpers", "AGENTS.md", ".next",
  "lib/data/os.ts", "lib/data/depth.json", "content/operating-systems-depth",
  ...["0a-deep-processes", "0b-deep-sync-memory", "0c-deep-storage", "0d-deep-security-advanced", "1-intro-cpu", "2-memory", "3-concurrency", "4-persistence", "5-distributed-security"]
    .map((f) => `content/operating-systems/${f}.md`)];
for (const path of old) {
  const url = new URL(`../${path}`, import.meta.url);
  if (!existsSync(url)) continue;
  rmSync(url, { recursive: true, force: true });
  console.log("removed", path);
}
console.log("Done.");
