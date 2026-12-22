"use client";

import { useEffect } from "react";
import { isDone, progress, useProgress } from "@/lib/progress";

/** Records the visit, and offers the "Mark as done" toggle. */
export function LessonActions({ slug }: { slug: string }) {
  const p = useProgress();
  const done = isDone(p, slug);

  useEffect(() => {
    progress.visit(slug);
  }, [slug]);

  return (
    <button
      type="button"
      aria-pressed={done}
      onClick={() => progress.setDone(slug, !done)}
      className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg border px-3.5 font-sans text-[14px] ${done ? "border-lime text-lime" : "border-edge text-paper hover:border-construct"}`}
    >
      {done ? "Done ✓" : "Mark as done"}
    </button>
  );
}
