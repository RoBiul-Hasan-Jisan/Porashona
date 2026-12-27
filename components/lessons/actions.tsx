"use client";
import { Bookmark, BookmarkCheck, CheckCircle2, Circle } from "lucide-react";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useProgress } from "@/lib/hooks/useProgress";

export function LessonActions({ lessonKey }: { lessonKey: string }) {
  const { progress, toggleComplete, toggleBookmark } = useProgress();
  const done = !!progress.completed[lessonKey], saved = progress.bookmarks.includes(lessonKey);
  return (
    <div className="flex flex-wrap gap-2">
      <Button size="sm" variant={done ? "soft" : "default"} aria-pressed={done} onClick={() => toggleComplete(lessonKey)}>{done ? <CheckCircle2 /> : <Circle />}{done ? "Completed" : "Mark as completed"}</Button>
      <Button size="sm" variant="outline" aria-pressed={saved} onClick={() => toggleBookmark(lessonKey)}>{saved ? <BookmarkCheck /> : <Bookmark />}{saved ? "Bookmarked" : "Bookmark"}</Button>
    </div>
  );
}
export function RecordVisit({ lessonKey }: { lessonKey: string }) {
  const { visit } = useProgress();
  useEffect(() => visit(lessonKey), [lessonKey, visit]);
  return null;
}
