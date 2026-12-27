import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export const Container = ({ className, children }: { className?: string; children: ReactNode }) =>
  <div className={cn("mx-auto w-full max-w-6xl px-4 sm:px-6", className)}>{children}</div>;
export function PageHeader({ title, children }: { title: ReactNode; children?: ReactNode }) {
  return (
    <div className="border-b border-border bg-surface"><Container className="py-10">
      <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
      {children && <p className="mt-2 max-w-2xl text-muted">{children}</p>}
    </Container></div>
  );
}
export function Section({ title, description, action, children, className }: { title: ReactNode; description?: ReactNode; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn("py-12 sm:py-16", className)}><Container>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div><h2 className="text-2xl font-semibold tracking-tight">{title}</h2>{description && <p className="mt-1 max-w-xl text-muted">{description}</p>}</div>
        {action}
      </div>
      {children}
    </Container></section>
  );
}
