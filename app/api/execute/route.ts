import { NextResponse } from "next/server";

// Judge0 CE default language ids. Confirm with GET {JUDGE0_URL}/languages for your instance.
const IDS: Record<string, number> = { c: 50, cpp: 54, python: 71, java: 62, typescript: 74, sql: 82, javascript: 63 };
const hits = new Map<string, number[]>();

/** Proxy to an external sandbox. This route never evaluates submitted code itself. */
export async function POST(request: Request) {
  const base = process.env.JUDGE0_URL;
  if (!base) return NextResponse.json({ error: "No execution backend is configured, so this code was NOT run." }, { status: 501 });

  // Basic per-instance rate limit. Use a shared store in production.
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0] ?? "local", now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  if (recent.length >= 20) return NextResponse.json({ error: "Too many runs. Wait a minute." }, { status: 429 });
  hits.set(ip, [...recent, now]);

  const body = await request.json().catch(() => null) as { language?: string; source?: string; stdin?: string } | null;
  const id = body?.language ? IDS[body.language] : undefined;
  if (!id || typeof body?.source !== "string" || body.source.length > 20_000 || (body.stdin?.length ?? 0) > 10_000)
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });

  try {
    const res = await fetch(`${base.replace(/\/$/, "")}/submissions?base64_encoded=true&wait=true`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(process.env.JUDGE0_TOKEN ? { "X-Auth-Token": process.env.JUDGE0_TOKEN } : {}) },
      body: JSON.stringify({ language_id: id, source_code: Buffer.from(body.source).toString("base64"), stdin: Buffer.from(body.stdin ?? "").toString("base64"), cpu_time_limit: 3, memory_limit: 128000 }),
      signal: AbortSignal.timeout(20_000),
    });
    if (!res.ok) throw new Error(String(res.status));
    const r = await res.json();
    const text = (v?: string | null) => (v ? Buffer.from(v, "base64").toString("utf8").slice(0, 20_000) : "");
    const status = r.status?.id === 3 ? "ok" : r.status?.id === 5 ? "timeout" : "error";
    return NextResponse.json({ status, stdout: text(r.stdout), stderr: text(r.compile_output) || text(r.stderr) || (status === "ok" ? "" : r.status?.description ?? ""), provider: "Judge0 sandbox" });
  } catch {
    return NextResponse.json({ error: "The execution sandbox did not respond." }, { status: 502 });
  }
}
