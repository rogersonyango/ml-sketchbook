"use client";

import Link from "next/link";
import { doneCount, isDone, useProgress } from "@/lib/progress";
import { paths } from "@/lib/paths";
import { getSketch } from "@/lib/site";

/** Every path with its stops in order, and how far this browser has got along it. */
export function PathList() {
  const p = useProgress();
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {paths.map((path) => {
        const done = doneCount(p, path.stops);
        return (
          <section key={path.id} id={path.id} className="scroll-mt-24 rounded-2xl border border-rule p-6" aria-labelledby={`${path.id}-title`}>
            <span className="mb-3 block h-1.5 w-8 rounded-full" style={{ background: path.colour }} aria-hidden="true" />
            <h2 id={`${path.id}-title`} className="m-0 font-display text-[22px] font-semibold">
              {path.name}
            </h2>
            <p className="mb-5 mt-1.5 text-[15px] text-muted">
              {path.blurb}
              {p && done > 0 ? ` ${done} of ${path.stops.length} done.` : ""}
            </p>
            <ol className="m-0 flex list-none flex-col p-0">
              {path.stops.map((slug, i) => {
                const s = getSketch(slug);
                const d = isDone(p, slug);
                return (
                  <li key={slug} className="relative flex gap-3.5 pb-4 last:pb-0">
                    {i < path.stops.length - 1 && (
                      <span className="absolute left-[9px] top-6 h-[calc(100%-14px)] w-0.5" style={{ background: path.colour, opacity: 0.5 }} aria-hidden="true" />
                    )}
                    <span
                      className="relative mt-0.5 h-5 w-5 shrink-0 rounded-full border-[3px]"
                      style={{ borderColor: path.colour, background: d ? path.colour : "rgb(var(--ink))" }}
                      aria-hidden="true"
                    />
                    <Link href={`/sketches/${slug}`} className="flex flex-col text-paper hover:text-lime">
                      <span className="font-medium">
                        {s.number} · {s.title}
                        {d && <span className="ml-2 font-mono text-[12px] text-lime">done ✓</span>}
                      </span>
                      <span className="text-[14px] text-muted">{s.blurb}</span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </section>
        );
      })}
    </div>
  );
}
