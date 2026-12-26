import Link from "next/link";
import { LessonActions } from "./LessonActions";
import { LessonTabs } from "./LessonTabs";
import { Quiz } from "./Quiz";
import { buttonPrimary, buttonSecondary } from "./ui";
import { glossary } from "@/lib/glossary";
import { lessonTabs } from "@/lib/lesson-tabs";
import { pathsThrough } from "@/lib/paths";
import { quizzes } from "@/lib/quizzes";
import { getSketch, nextSketch, prevSketch, site } from "@/lib/site";
import { JsonLd, absolute } from "@/lib/seo";

interface Props {
  slug: string;
  /** Title shown on the page, when it differs from the short name (e.g. "Principal component analysis"). */
  title?: string;
  lede: React.ReactNode;
  /** The interactive sketch: figure, controls and code. */
  sketch: React.ReactNode;
  intuition: React.ReactNode;
  maths: React.ReactNode;
  code: React.ReactNode;
}

const sideHeading = "mb-2.5 mt-0 font-mono text-[12px] font-normal uppercase tracking-[0.08em] text-muted";

/** The Lab lesson: the sketch first, then the lesson in tabs, with paths, terms and what's next beside it. */
export function LessonLayout({ slug, title, lede, sketch, intuition, maths, code }: Props) {
  const s = getSketch(slug);
  const next = nextSketch(slug);
  const prev = prevSketch(slug);
  const terms = glossary.filter((t) => t.sketches.includes(slug));
  const inPaths = pathsThrough(slug);
  const label = (id: string) => lessonTabs.find((t) => t.id === id)!.label;

  const notebook = (
    <div className="max-w-[700px]">
      <p className="mb-5 mt-0 text-[17px] leading-[1.7] text-body">
        The notebook builds the same algorithm in NumPy, step by step, and saves a few runs to{" "}
        <code className="rounded bg-well px-1.5 py-0.5 font-mono text-[0.88em] text-paper">fixtures/</code>. The test suite
        replays those runs in TypeScript and checks that every number matches what you see in the sketch.
      </p>
      <div className="flex flex-wrap gap-3">
        <a href={site.colabUrl(s.notebook)} className={buttonPrimary}>
          Open in Colab ↗
        </a>
        <a href={site.notebookUrl(s.notebook)} className={buttonSecondary}>
          View on GitHub ↗
        </a>
        <a href={site.sourceUrl(s.source)} className={buttonSecondary}>
          TypeScript source ↗
        </a>
      </div>
    </div>
  );

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "LearningResource",
          name: title ?? s.title,
          description: s.description,
          url: absolute(`/sketches/${slug}`),
          learningResourceType: ["Interactive simulation", "Lesson", "Quiz"],
          educationalLevel: "Beginner",
          inLanguage: "en",
          isAccessibleForFree: true,
          teaches: terms.map((t) => t.term),
          isPartOf: { "@type": "WebSite", name: site.name, url: absolute("/") },
          license: "https://opensource.org/licenses/MIT",
        }}
      />
      <div className="bg-grid">
        <div className="mx-auto max-w-[1240px] px-6 pb-10 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3 py-4 font-mono text-[13px]">
            <nav aria-label="Breadcrumb" className="flex items-center gap-2.5">
              <Link href="/sketches" className="text-body hover:text-lime">
                Sketches
              </Link>
              <span className="text-construct">/</span>
              <span className="text-paper" aria-current="page">
                {s.number} · {s.title}
              </span>
            </nav>
            <LessonActions slug={slug} />
          </div>

          <h1 className="mb-2 mt-4 font-display text-[36px] font-bold tracking-[-0.03em] sm:text-[40px]">{title ?? s.title}</h1>
          <div className="mb-6 mt-0 max-w-[720px] text-base leading-[1.55] text-body">{lede}</div>

          {sketch}
        </div>
      </div>

      <div className="mx-auto max-w-[1240px] px-6 pb-20 pt-10 sm:px-8">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-[minmax(0,1fr)_260px] lg:gap-14">
          <LessonTabs
            slug={slug}
            panels={[
              { id: "intuition", label: label("intuition"), content: <div className="max-w-[700px]">{intuition}</div> },
              { id: "maths", label: label("maths"), content: <div className="max-w-[700px]">{maths}</div> },
              { id: "code", label: label("code"), content: <div className="max-w-[700px]">{code}</div> },
              { id: "quiz", label: `${label("quiz")} · ${quizzes[slug].length}`, content: <Quiz slug={slug} questions={quizzes[slug]} /> },
              { id: "notebook", label: label("notebook"), content: notebook },
            ]}
          />

          <aside className="flex flex-col gap-8 text-[14px] lg:pt-[62px]">
            <div>
              <h2 className={sideHeading}>In these paths</h2>
              <ul className="m-0 list-none p-0">
                {inPaths.map(({ path, index }) => (
                  <li key={path.id}>
                    <Link href={`/paths#${path.id}`} className="flex min-h-[36px] items-center gap-2.5 text-paper hover:text-lime">
                      <span className="h-[5px] w-4 shrink-0 rounded-full" style={{ background: path.colour }} aria-hidden="true" />
                      {path.name} · {index + 1} of {path.stops.length}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className={sideHeading}>Terms</h2>
              <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0">
                {terms.map((t) => (
                  <li key={t.id}>
                    <Link href={`/glossary#${t.id}`} title={t.definition} className="inline-block rounded-md bg-well px-2.5 py-1.5 text-body hover:text-lime">
                      {t.term}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            {next && (
              <div>
                <h2 className={sideHeading}>Next</h2>
                <Link href={`/sketches/${next.slug}`} className="font-display text-[16px] font-semibold text-paper hover:text-lime">
                  {next.number} · {next.title} →
                </Link>
              </div>
            )}
          </aside>
        </div>

        <nav aria-label="Other sketches" className="mt-16 grid gap-4 border-t border-rule pt-8 sm:grid-cols-2">
          {prev ? (
            <Link href={`/sketches/${prev.slug}`} className="flex flex-col gap-1 rounded-xl border border-rule p-5 text-paper hover:border-construct hover:text-paper">
              <span className="font-mono text-[12px] text-muted">← Previous</span>
              <span className="font-display text-[18px] font-semibold">
                {prev.number} · {prev.title}
              </span>
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link
              href={`/sketches/${next.slug}`}
              className="flex flex-col gap-1 rounded-xl border border-rule p-5 text-right text-paper hover:border-construct hover:text-paper"
            >
              <span className="font-mono text-[12px] text-muted">Next →</span>
              <span className="font-display text-[18px] font-semibold">
                {next.number} · {next.title}
              </span>
            </Link>
          ) : (
            <Link href="/paths" className="flex flex-col gap-1 rounded-xl border border-rule p-5 text-right text-paper hover:border-construct hover:text-paper">
              <span className="font-mono text-[12px] text-muted">That&apos;s all five →</span>
              <span className="font-display text-[18px] font-semibold">See the route map</span>
            </Link>
          )}
        </nav>
      </div>
    </>
  );
}
