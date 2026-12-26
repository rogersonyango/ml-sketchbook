"use client";

import Link from "next/link";
import { HeroFigure } from "./HeroFigure";
import { SketchThumb } from "./SketchThumb";
import { buttonPrimary, buttonSecondary } from "./ui";
import { doneCount, hasStarted, isDone, upNext, useProgress } from "@/lib/progress";
import { mainPath } from "@/lib/paths";
import { getSketch, site } from "@/lib/site";
import { tabLabel } from "@/lib/lesson-tabs";

/**
 * First visit: the interactive gradient descent hero.
 * Once this browser has progress: a welcome back with the lesson to continue.
 */
export function HomeHero() {
  const p = useProgress();
  if (!hasStarted(p)) return <FirstVisitHero />;
  return <WelcomeBackHero />;
}

function FirstVisitHero() {
  return (
    <div className="flex flex-wrap items-center gap-12 pb-16 pt-14 sm:pt-16">
      <div className="flex min-w-0 flex-[1_1_440px] flex-col gap-7">
        <h1 className="m-0 font-display text-[56px] font-bold leading-[0.98] tracking-tightest sm:text-[80px]">
          Don&apos;t just
          <br />
          learn.
          <br />
          <span className="hl text-lime">Experiment.</span>
        </h1>
        <p className="m-0 max-w-[480px] text-[19px] leading-[1.55] text-body">
          Interactive machine learning sketches. Drag the points, change the learning rate and watch the from-scratch code
          run, one line at a time.
        </p>
        <div className="flex flex-wrap gap-3.5">
          <Link href="/sketches/gradient-descent" className={buttonPrimary}>
            Open Sketch 01 →
          </Link>
          <a href={site.notebookUrl("01_gradient_descent.ipynb")} className={buttonSecondary}>
            Read the notebook
          </a>
        </div>
      </div>
      <HeroFigure />
    </div>
  );
}

function WelcomeBackHero() {
  const p = useProgress();
  const nextSlug = upNext(p);
  const done = doneCount(p);
  const total = mainPath.stops.length;

  if (!nextSlug) {
    return (
      <div className="flex flex-col gap-6 pb-16 pt-16">
        <h1 className="m-0 font-display text-[48px] font-bold leading-none tracking-tightest sm:text-[64px]">
          Welcome back.
          <br />
          <span className="hl text-lime">You&apos;ve done them all.</span>
        </h1>
        <p className="m-0 max-w-[520px] text-[18px] leading-[1.6] text-body">
          Every sketch in Foundations is finished. Go back and break something, or tell us what the next sketch should be.
        </p>
        <div className="flex flex-wrap gap-3.5">
          <Link href="/progress" className={buttonPrimary}>
            Your progress →
          </Link>
          <Link href="/contribute" className={buttonSecondary}>
            Suggest the next sketch
          </Link>
        </div>
      </div>
    );
  }

  const next = getSketch(nextSlug);
  const entry = p?.sketches[nextSlug];
  const started = Boolean(entry) && !isDone(p, nextSlug);

  return (
    <div className="flex flex-wrap items-center gap-12 pb-14 pt-14">
      <div className="flex min-w-0 flex-[1_1_440px] flex-col gap-6">
        <h1 className="m-0 font-display text-[48px] font-bold leading-none tracking-tightest sm:text-[60px]">
          Welcome back.
          <br />
          <span className="hl text-lime">Keep experimenting.</span>
        </h1>
        <div className="flex max-w-[480px] flex-col gap-4 rounded-xl border border-edge bg-panel p-[22px]">
          <div className="flex items-baseline justify-between gap-3 font-mono text-[12px] text-muted">
            <span>Up next · {mainPath.name}</span>
            <span>
              {done} of {total} done
            </span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="font-display text-[26px] font-semibold tracking-[-0.02em]">
              {next.number} · {next.title}
            </span>
            <span className="text-[15px] text-body">
              {started && entry?.tab ? `You stopped at “${tabLabel(entry.tab)}”.` : next.blurb}
            </span>
          </div>
          <div className="flex gap-1.5" aria-hidden="true">
            {mainPath.stops.map((slug) => (
              <span
                key={slug}
                className={`h-1 flex-1 rounded-sm ${isDone(p, slug) ? "bg-lime" : slug === nextSlug && started ? "bg-lime/40" : "bg-edge"}`}
              />
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link href={`/sketches/${next.slug}${started && entry?.tab ? `#${entry.tab}` : ""}`} className={buttonPrimary}>
              {started ? "Continue" : "Start"} {next.title} →
            </Link>
            <Link href="/sketches" className="text-[15px] text-body hover:text-lime">
              Browse all sketches
            </Link>
          </div>
        </div>
      </div>
      <figure className="relative m-0 min-w-0 flex-[1_1_520px]">
        <figcaption className="absolute right-0 top-0 font-mono text-[13px] leading-[1.6] text-body">
          <div className="text-lime">{started ? "where you stopped" : "up next"}</div>
          <div>
            {next.number} · {next.title}
          </div>
        </figcaption>
        <div className="pt-12">
          <SketchThumb slug={next.slug} />
        </div>
      </figure>
    </div>
  );
}
