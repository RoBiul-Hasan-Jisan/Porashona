"use client";
import { Button } from "@/components/ui/button";
export default function Error({ reset }: { error: Error; reset: () => void }) {
  return <div className="px-4 py-24 text-center"><h1 className="text-2xl font-semibold">Something went wrong</h1><p className="mt-2 text-muted">Your saved progress is safe.</p><Button className="mt-6" onClick={reset}>Try again</Button></div>;
}
