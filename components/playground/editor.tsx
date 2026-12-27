"use client";
import Editor, { loader } from "@monaco-editor/react";
import { useEffect, useState } from "react";

loader.config({ paths: { vs: "/monaco/vs" } });

export function useIsDark() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const read = () => setDark(document.documentElement.classList.contains("dark"));
    read(); window.addEventListener("themechange", read);
    return () => window.removeEventListener("themechange", read);
  }, []);
  return dark;
}
export function CodeEditor({ value, language, onChange, height = "420px", theme }: { value: string; language: string; onChange: (v: string) => void; height?: string; theme?: "light" | "vs-dark" }) {
  const dark = useIsDark();
  return <Editor height={height} language={language} value={value} theme={theme ?? (dark ? "vs-dark" : "light")} onChange={(v) => onChange(v ?? "")}
    loading={<p role="status" className="p-4 text-sm text-muted">Loading editor…</p>}
    options={{ minimap: { enabled: false }, fontSize: 14, scrollBeyondLastLine: false, automaticLayout: true, tabSize: 4, ariaLabel: "Code editor", wordWrap: "on" }} />;
}
