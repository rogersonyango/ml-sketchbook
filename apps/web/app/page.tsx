import { HomeHero } from "@/components/HomeHero";
import { SketchGrid } from "@/components/SketchGrid";
import { CodeCompare } from "@/components/CodeCompare";
import { HowItWorks, InsightsAndResources, OpenSourceBand, PathCards } from "@/components/HomeSections";
import { Container, SectionHeading } from "@/components/ui";
import { JsonLd, absolute, pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata = pageMetadata({ path: "/", description: site.description });

export default function Home() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: site.name,
          alternateName: "MLSketchbook",
          description: site.description,
          url: `${absolute("/")}/`,
        }}
      />
      <div className="bg-grid">
        <Container>
          <HomeHero />
        </Container>
      </div>

      <Container className="pb-24">
        <section className="pt-16" aria-labelledby="sketches-heading">
          <h2 id="sketches-heading" className="mb-5 mt-0 font-display text-[28px] font-semibold tracking-[-0.02em] sm:text-[32px]">
            The sketches
          </h2>
          <SketchGrid />
        </section>

        <section className="pt-24">
          <SectionHeading title="Every sketch works the same way" />
          <HowItWorks />
        </section>

        <section className="pt-24">
          <SectionHeading title="The code you see is the code that runs" />
          <p className="-mt-2 mb-6 max-w-[680px] text-[17px] leading-[1.6] text-body">
            Every sketch runs from-scratch TypeScript in your browser. A NumPy notebook runs the same algorithm, and the
            tests check that both give the same numbers.
          </p>
          <CodeCompare />
        </section>

        <section className="pt-24">
          <SectionHeading title="Not sure where to start?" href="/paths" linkLabel="See the route map" />
          <PathCards />
        </section>

        <section className="pt-24">
          <InsightsAndResources />
        </section>

        <section className="pt-24">
          <OpenSourceBand />
        </section>
      </Container>
    </>
  );
}
