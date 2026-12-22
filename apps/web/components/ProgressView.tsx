"use client";

import Link from "next/link";
import { SketchThumb } from "./SketchThumb";
import { buttonPrimary } from "./ui";
import { doneCount, hasStarted, isDone, progress, upNext, useProgress } from "@/lib/progress";
import { tabLabel } from "@/lib/lesson-tabs";
import { getSketch, sketches } from "@/lib/site";

/** The preset that breaks each sketch, for "Break something you've finished". */
const breakers: Record<string, string> = {
  "gradient-descent": "push the step size past 0.125 with “Step too big”",
  "k-means": "start all three centres in a row with “Bad start”",
  pca: "drag the direction off course with “One outlier”",
  "decision-trees": "let it overfit with “No depth limit”",
  attention: "blur the two “the”s with “Position-blind”",
};

/** "Your sketchbook": progress saved in this browser. */
export function ProgressView() {
  const p = useProgress();

  if (p === null) return <div className="min-h-[420px]" aria-busy="true" />;

  if (!hasStarted(p)) {
    return (
      <div className="flex flex-col items-start gap-5 rounded-2xl border border-dashed border-edge p-8">
        <h2 className="m-0 font-display text-[26px] font-semibold">Nothing here yet</h2>
        <p className="m-0 max-w-[560px] text-[16px] leading-[1.6] text-body">
          Open a sketch and your progress appears here: what you&apos;ve finished, where you stopped, and your quiz results.
        </p>
        <Link href="/sketches/gradient-descent" className={buttonPrimary}>
          Start with gradient descent →
        </Link>
      </div>
    );
  }

  const next = upNext(p);
  const done = doneCount(p, sketches.map((s) => s.slug));
  const open = sketches.filter((s) => p.sketches[s.slug] && !isDone(p, s.slug)).length;
  const finished = sketches.filter((s) => isDone(p, s.slug));

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
        <p className="m-0 text-[17px] text-body">
          {done} {done === 1 ? "sketch" : "sketches"} finished{open > 0 ? `, ${open} open` : ""}.
        </p>
        {next && (
          <Link href={`/sketches/${next}`} className={buttonPrimary}>
            {p.sketches[next] ? "Continue" : "Start"} {getSketch(next).title} →
          </Link>
        )}
      </div>

      <ul className="m-0 grid list-none grid-cols-1 gap-3.5 p-0 sm:grid-cols-2 lg:grid-cols-5">
        {sketches.map((s) => {
          const entry = p.sketches[s.slug];
          const d = isDone(p, s.slug);
          const status = d
            ? `done ✓${entry?.quiz ? ` · quiz ${entry.quiz.correct}/${entry.quiz.total}` : ""}`
            : entry
              ? entry.tab
                ? `stopped at ${tabLabel(entry.tab)}`
                : "opened"
              : "not started";
          return (
            <li key={s.slug}>
              <Link
                href={`/sketches/${s.slug}`}
                className={`flex h-full flex-col overflow-hidden rounded-xl text-paper hover:text-paper ${
                  s.slug === next ? "border border-lime bg-panel" : entry ? "border border-rule bg-panel hover:border-construct" : "border border-dashed border-edge hover:border-construct"
                }`}
              >
                <div className={entry ? "bg-[#121315]" : ""}>
                  <SketchThumb slug={s.slug} dim={!entry} />
                </div>
                <div className="flex flex-col gap-1 px-3.5 pb-3.5 pt-3">
                  <span className={`font-mono text-[12px] ${d ? "text-lime" : entry ? "text-paper" : "text-muted"}`}>
                    {s.number} · {status}
                  </span>
                  <span className={`font-display text-[16px] font-semibold ${entry ? "" : "text-body"}`}>{s.title}</span>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>

      <div className="mt-8 grid gap-5 md:grid-cols-2">
        <section className="rounded-xl bg-well p-5 sm:p-6">
          <h2 className="mb-3 mt-0 font-display text-[18px] font-semibold">Break something you&apos;ve finished</h2>
          {finished.length === 0 ? (
            <p className="m-0 text-[15px] text-muted">Finish a sketch and its ways to break it show up here.</p>
          ) : (
            finished.map((s) => (
              <Link key={s.slug} href={`/sketches/${s.slug}`} className="flex justify-between gap-3 border-t border-rule py-2.5 text-[15px] text-paper hover:text-lime">
                <span>
                  {s.title}: {breakers[s.slug]}
                </span>
                <span className="text-muted">→</span>
              </Link>
            ))
          )}
        </section>
        <section className="rounded-xl bg-well p-5 sm:p-6">
          <h2 className="mb-3 mt-0 font-display text-[18px] font-semibold">Saved in this browser</h2>
          <p className="m-0 text-[15px] leading-[1.6] text-body">
            Your progress lives in this browser only. Accounts are on the way, so you can keep it on any device.
          </p>
          <button
            type="button"
            onClick={() => {
              if (window.confirm("Clear all progress saved in this browser? This can't be undone.")) progress.reset();
            }}
            className="mt-4 min-h-[40px] rounded-lg border border-edge px-4 text-[14px] text-body hover:border-warn hover:text-warn"
          >
            Clear progress
          </button>
        </section>
      </div>
    </div>
  );
}
