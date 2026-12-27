"use client";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, ProgressBar } from "@/components/ui/primitives";
import { achievements } from "@/lib/data/achievements";
import { lessonIndex } from "@/lib/data/courses";
import { useProgress } from "@/lib/hooks/useProgress";

export function ProgressPreview() {
  const { progress } = useProgress();
  const done = lessonIndex.filter((l) => progress.completed[l.key]).length, earned = achievements.filter((a) => a.earned(progress)).length;
  return (
    <Card className="flex flex-wrap items-center gap-6 p-6">
      <div className="min-w-56 flex-1"><p className="mb-2 text-sm">{done} of {lessonIndex.length} lessons completed · {earned} of {achievements.length} achievements</p><ProgressBar label="Your progress" value={(done / lessonIndex.length) * 100} />
        <p className="mt-2 text-xs text-muted">These are your real numbers from this device.</p></div>
      <Button asChild variant="outline"><Link href="/dashboard">Open dashboard</Link></Button>
    </Card>
  );
}
