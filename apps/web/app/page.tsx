import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { HeroFigure } from "@/components/HeroFigure";
import { site, sketches } from "@/lib/site";

const statusLabel = { live: "live", next: "next", planned: "planned" } as const;

export default function Home() {
  return (
    <div className="bg-grid min-h-screen">
      <div className="mx-auto max-w-[1200px] px-6 sm:px-10">
        <SiteHeader />

        <main className="flex flex-wrap items-center gap-12 pb-12 pt-16">
          <div className="flex min-w-0 flex-[1_1_440px] flex-col gap-7">
            <h1 className="m-0 font-display text-[56px] font-bold leading-[0.98] tracking-tightest sm:text-[80px]">
              Don&apos;t just
              <br />
              learn.
              <br />
              <span className="text-lime">Experiment.</span>
            </h1>
            <p className="m-0 max-w-[480px] text-[19px] leading-[1.55] text-body">
              Interactive machine learning sketches. Drag the points, change the learning rate and watch the
              from-scratch code run, one line at a time.
            </p>
            <div className="flex flex-wrap gap-3.5">
              <Link
                href="/sketches/gradient-descent"
                className="inline-flex min-h-[48px] items-center rounded-lg bg-lime px-[22px] text-base font-semibold text-ink hover:bg-paper"
              >
                Open Sketch 01 →
              </Link>
              <a
                href={site.notebookUrl("01_gradient_descent.ipynb")}
                className="inline-flex min-h-[48px] items-center rounded-lg border border-edge px-[22px] text-base font-medium text-paper hover:border-lime"
              >
                Read the notebook
              </a>
            </div>
          </div>
          <HeroFigure />
        </main>

        <section
          id="contents"
          aria-label="Sketches"
          className="mb-14 grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-px overflow-hidden rounded-[10px] border border-rule bg-rule font-mono text-[13px]"
        >
          {sketches.map((s) => {
            const body = (
              <>
                <span className={s.status === "live" ? "text-lime" : "text-muted"}>
                  {s.number} · {statusLabel[s.status]}
                </span>
                <span className={`font-display text-[17px] font-semibold ${s.status === "live" ? "text-paper" : "text-body"}`}>
                  {s.title}
                </span>
              </>
            );
            return s.status === "live" ? (
              <Link key={s.slug} href={`/sketches/${s.slug}`} className="flex flex-col gap-1.5 bg-ink px-5 py-[18px] hover:bg-panel">
                {body}
              </Link>
            ) : (
              <div key={s.slug} className="flex flex-col gap-1.5 bg-ink px-5 py-[18px]">
                {body}
              </div>
            );
          })}
        </section>
      </div>
    </div>
  );
}
