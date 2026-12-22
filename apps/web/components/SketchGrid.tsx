"use client";

import Link from "next/link";
import { useState } from "react";
import { SketchThumb } from "./SketchThumb";
import { isDone, useProgress } from "@/lib/progress";
import { sketches, topics, type Topic } from "@/lib/site";

/** Cards for every sketch, with topic filters. Finished sketches get a tick once this browser has progress. */
export function SketchGrid({ suggestCard = true }: { suggestCard?: boolean }) {
  const [topic, setTopic] = useState<Topic | "All">("All");
  const p = useProgress();
  const shown = topic === "All" ? sketches : sketches.filter((s) => s.topic === topic);

  return (
    <div>
      <div role="group" aria-label="Filter by topic" className="mb-6 flex flex-wrap gap-2 text-[13px]">
        {(["All", ...topics] as const).map((t) => {
          const on = t === topic;
          return (
            <button
              key={t}
              type="button"
              aria-pressed={on}
              onClick={() => setTopic(t)}
              className={`min-h-[36px] rounded-full border px-3.5 ${on ? "border-lime bg-lime font-semibold text-ink" : "border-edge text-body hover:border-construct hover:text-paper"}`}
            >
              {t}
            </button>
          );
        })}
      </div>
      <ul className="m-0 grid list-none grid-cols-1 gap-5 p-0 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((s) => (
          <li key={s.slug}>
            <Link
              href={`/sketches/${s.slug}`}
              className="group flex h-full flex-col overflow-hidden rounded-[14px] border border-rule bg-panel text-paper hover:border-construct hover:text-paper"
            >
              <div className="bg-[#121315]">
                <SketchThumb slug={s.slug} />
              </div>
              <div className="flex flex-col gap-1.5 px-[18px] pb-[18px] pt-4">
                <span className="flex justify-between gap-2 font-mono text-[12px] text-lime">
                  <span>
                    {s.number} · {s.topic}
                  </span>
                  {isDone(p, s.slug) && <span>done ✓</span>}
                </span>
                <span className="font-display text-[20px] font-semibold group-hover:text-lime">{s.title}</span>
                <span className="text-[14px] leading-[1.5] text-muted">{s.blurb}</span>
              </div>
            </Link>
          </li>
        ))}
        {suggestCard && topic === "All" && (
          <li className="flex flex-col justify-center gap-2.5 rounded-[14px] border border-dashed border-edge p-6">
            <span className="font-mono text-[12px] text-muted">{String(sketches.length + 1).padStart(2, "0")} · Next up</span>
            <span className="font-display text-[20px] font-semibold">What should come next?</span>
            <span className="text-[14px] text-muted">Suggest the next sketch, or build it yourself.</span>
            <Link href="/contribute" className="text-[14px] text-lime hover:underline">
              How to suggest one →
            </Link>
          </li>
        )}
      </ul>
    </div>
  );
}
