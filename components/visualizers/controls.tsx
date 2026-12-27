"use client";
import { Pause, Play, RotateCcw, SkipBack, SkipForward } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

/** Shared play/pause/step state for any animation made of discrete steps. */
export function useStepper(length: number, speed = 500, autoPlay = false) {
  const [index, setIndex] = useState(0), [playing, setPlaying] = useState(autoPlay);
  useEffect(() => {
    if (!playing) return;
    if (index >= length - 1) { setPlaying(false); return; }
    const t = setTimeout(() => setIndex((i) => i + 1), speed);
    return () => clearTimeout(t);
  }, [playing, index, length, speed]);
  return {
    index: Math.min(index, Math.max(0, length - 1)), playing,
    toggle: () => { if (index >= length - 1) setIndex(0); setPlaying((p) => !p); },
    next: () => { setPlaying(false); setIndex((i) => Math.min(i + 1, length - 1)); },
    prev: () => { setPlaying(false); setIndex((i) => Math.max(i - 1, 0)); },
    reset: () => { setPlaying(false); setIndex(0); },
  };
}
export function StepControls({ s, length }: { s: ReturnType<typeof useStepper>; length: number }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button size="sm" onClick={s.toggle}>{s.playing ? <Pause /> : <Play />}{s.playing ? "Pause" : "Play"}</Button>
      <Button size="icon" variant="outline" onClick={s.prev} disabled={s.index === 0} aria-label="Step back"><SkipBack /></Button>
      <Button size="icon" variant="outline" onClick={s.next} disabled={s.index >= length - 1} aria-label="Step forward"><SkipForward /></Button>
      <Button size="icon" variant="outline" onClick={s.reset} aria-label="Reset"><RotateCcw /></Button>
      <span className="ml-auto text-xs text-muted tabular-nums">Step {s.index + 1} / {length}</span>
    </div>
  );
}
export const parseList = (text: string, max = 24, limit = 999) =>
  text.split(/[\s,]+/).filter(Boolean).map(Number).filter((n) => Number.isInteger(n) && n >= 0 && n <= limit).slice(0, max);
