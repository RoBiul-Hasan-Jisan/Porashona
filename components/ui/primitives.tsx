import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { Mascot } from "@/components/shared/mascot";

export const Card = ({ className, ...p }: ComponentProps<"div">) => <div className={cn("rounded-3xl border border-border bg-surface shadow-sm shadow-primary/5", className)} {...p} />;
const tones = { neutral: "bg-surface-2 text-muted", accent: "bg-accent-soft text-primary", Easy: "bg-ok/12 text-ok", Medium: "bg-warn/12 text-warn", Hard: "bg-bad/12 text-bad" };
export const Badge = ({ tone = "neutral", children }: { tone?: keyof typeof tones; children: ReactNode }) =>
  <span className={cn("inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium", tones[tone])}>{children}</span>;
export const field = "h-10 rounded-lg border border-border bg-surface px-3 text-sm";
export const Input = ({ className, ...p }: ComponentProps<"input">) => <input className={cn(field, className)} {...p} />;
export function Select({ label, value, onChange, options, className }: { label: string; value: string; onChange: (v: string) => void; options: (string | [string, string])[]; className?: string }) {
  return (
    <label className={cn("flex flex-col gap-1 text-xs font-medium text-muted", className)}>{label}
      <select aria-label={label} className={cn(field, "text-fg")} value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => { const [v, t] = typeof o === "string" ? [o, o] : o; return <option key={v} value={v}>{t}</option>; })}
      </select>
    </label>
  );
}
export const ProgressBar = ({ value, label }: { value: number; label: string }) => (
  <div role="progressbar" aria-label={label} aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={100} className="h-1.5 overflow-hidden rounded-full bg-surface-2">
    <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${value}%` }} />
  </div>
);
export const EmptyState = ({ title, children }: { title: string; children?: ReactNode }) => (
  <div className="rounded-xl border border-dashed border-border px-6 py-10 text-center">
    <Mascot pose="think" size={96} /><p className="font-medium">{title}</p><div className="mx-auto mt-1 max-w-md text-sm text-muted">{children}</div>
  </div>
);
