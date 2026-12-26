import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { Container, PageHeader, buttonPrimary, buttonSecondary } from "@/components/ui";
import { site } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  path: "/contribute",
  title: "Contribute",
  description: "Suggest the next sketch, fix something, or build one yourself.",
});

const steps = [
  { name: "Notebook", text: "Write the algorithm in NumPy, from scratch, in notebooks/. Save a few runs as JSON in fixtures/." },
  { name: "TypeScript", text: "Port it to packages/core and add tests that replay the notebook's runs and match every number." },
  { name: "Sketch", text: "Draw the figure and the controls in apps/web, with presets that break the algorithm." },
  { name: "Lesson", text: "Write the intuition, maths and code tabs as MDX in content/lessons, plus a three-question quiz." },
];

const h2 = "mb-3 mt-0 font-display text-[28px] font-semibold tracking-[-0.02em]";

export default function ContributePage() {
  return (
    <>
      <PageHeader title="Contribute" lede="Suggest the next sketch, fix something that's wrong, or build a sketch yourself." />
      <Container className="pb-24 pt-12">
        <section className="grid gap-5 md:grid-cols-2">
          <div className="flex flex-col gap-3 rounded-2xl border border-rule p-6">
            <h2 className="m-0 font-display text-[22px] font-semibold">Suggest a sketch</h2>
            <p className="m-0 text-[15px] leading-[1.6] text-body">
              Which algorithm would you most like to push around? Open an issue and say why it would make a good sketch.
            </p>
            <a href={`${site.repoUrl}/issues/new`} className={`${buttonPrimary} mt-auto self-start`}>
              Open an issue ↗
            </a>
          </div>
          <div className="flex flex-col gap-3 rounded-2xl border border-rule p-6">
            <h2 className="m-0 font-display text-[22px] font-semibold">Fix something</h2>
            <p className="m-0 text-[15px] leading-[1.6] text-body">
              Found a mistake in a lesson, a bug in a sketch, or something confusing? Issues and pull requests are both welcome.
            </p>
            <a href={site.repoUrl} className={`${buttonSecondary} mt-auto self-start`}>
              View on GitHub ↗
            </a>
          </div>
        </section>

        <section className="pt-16">
          <h2 className={h2}>Add a sketch</h2>
          <p className="mb-6 mt-0 max-w-[680px] text-[16px] leading-[1.6] text-body">
            Every sketch is built the same way, so the numbers you see can always be checked against NumPy.
          </p>
          <ol className="m-0 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s, i) => (
              <li key={s.name} className="flex flex-col gap-2 rounded-xl bg-well p-5">
                <span className="font-mono text-[13px] text-lime">
                  {i + 1} · {s.name}
                </span>
                <span className="text-[15px] leading-[1.6] text-body">{s.text}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="pt-16">
          <h2 className={h2}>Run it locally</h2>
          <pre className="m-0 max-w-[680px] overflow-x-auto rounded-xl bg-code p-5 font-mono text-[14px] leading-[1.9] text-body">
            <code>
              {`git clone ${site.repoUrl}.git
cd ml-sketchbook
npm install
npm run dev        # the site, at localhost:3000
npm test           # the parity tests
npm run fixtures   # re-run the notebooks`}
            </code>
          </pre>
        </section>
      </Container>
    </>
  );
}
