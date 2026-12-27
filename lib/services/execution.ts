import type { CodeLanguage } from "../types/index.ts";

export interface RunRequest { language: CodeLanguage; source: string; stdin?: string }
export interface RunResult { status: "ok" | "error" | "timeout" | "demo"; stdout: string; stderr: string; provider: string }
export interface ExecutionProvider { name: string; run(req: RunRequest): Promise<RunResult> }

const demo = (stderr: string): RunResult => ({ status: "demo", stdout: "", stderr, provider: "Demo mode" });

/**
 * Runs JavaScript in a Web Worker inside the visitor's own browser. The code never reaches our server.
 * A worker has no DOM access and is terminated after the time limit.
 */
export const browserProvider: ExecutionProvider = {
  name: "Your browser (Web Worker)",
  run({ source, stdin = "" }) {
    return new Promise((resolve) => {
      const bootstrap = `
        const out = [];
        const fmt = (v) => typeof v === "string" ? v : JSON.stringify(v) ?? String(v);
        const push = (...a) => { if (out.length < 1000) out.push(a.map(fmt).join(" ")); };
        console.log = console.info = console.warn = console.error = push;
        onmessage = async (e) => {
          try {
            const AsyncFunction = (async () => {}).constructor;
            await new AsyncFunction("input", e.data.source)(e.data.stdin);
            postMessage({ status: "ok", stdout: out.join("\\n"), stderr: "" });
          } catch (err) { postMessage({ status: "error", stdout: out.join("\\n"), stderr: String(err) }); }
        };`;
      const url = URL.createObjectURL(new Blob([bootstrap], { type: "text/javascript" }));
      const worker = new Worker(url);
      const finish = (r: Omit<RunResult, "provider">) => { clearTimeout(timer); worker.terminate(); URL.revokeObjectURL(url); resolve({ ...r, provider: this.name }); };
      const timer = setTimeout(() => finish({ status: "timeout", stdout: "", stderr: "Stopped after 4 seconds (possible infinite loop)." }), 4000);
      worker.onmessage = (e) => finish(e.data);
      worker.onerror = (e) => finish({ status: "error", stdout: "", stderr: e.message });
      worker.postMessage({ source, stdin });
    });
  },
};

/** Calls our API route, which forwards to a configured sandbox. Nothing is executed on the Next.js server. */
export const remoteProvider: ExecutionProvider = {
  name: "Sandbox",
  async run(req) {
    try {
      const res = await fetch("/api/execute", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(req) });
      const data = await res.json();
      if (res.status === 501) return demo(data.error);
      if (!res.ok) return { status: "error", stdout: "", stderr: data.error ?? "Request failed", provider: this.name };
      return data as RunResult;
    } catch { return { status: "error", stdout: "", stderr: "Could not reach the execution service. Check your connection.", provider: this.name }; }
  },
};

export const providerFor = (language: CodeLanguage) => (language === "javascript" ? browserProvider : remoteProvider);
