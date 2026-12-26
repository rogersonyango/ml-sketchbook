import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { Container, PageHeader } from "@/components/ui";
import { glossary } from "@/lib/glossary";
import { getSketch } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  path: "/glossary",
  title: "Glossary",
  description: "Plain definitions of the machine learning terms used in the sketches.",
});

export default function GlossaryPage() {
  const terms = [...glossary].sort((a, b) => a.term.localeCompare(b.term));
  const letters = [...new Set(terms.map((t) => t.term[0].toUpperCase()))];
  return (
    <>
      <PageHeader title="Glossary" lede="Every term the lessons use, in plain words. Underlined terms in a lesson link here." />
      <Container className="pb-24 pt-10">
        <nav aria-label="Jump to letter" className="mb-8 flex flex-wrap gap-1.5 font-mono text-[13px]">
          {letters.map((l) => (
            <a key={l} href={`#letter-${l}`} className="flex h-9 w-9 items-center justify-center rounded-md border border-rule text-body hover:border-lime hover:text-lime">
              {l}
            </a>
          ))}
        </nav>
        <dl className="m-0 max-w-[820px]">
          {terms.map((t, i) => {
            const letter = t.term[0].toUpperCase();
            const firstOfLetter = i === 0 || terms[i - 1].term[0].toUpperCase() !== letter;
            return (
              <div
                key={t.id}
                id={t.id}
                className="scroll-mt-24 border-t border-rule py-5 target:rounded-lg target:border-transparent target:bg-well target:px-5"
              >
                {firstOfLetter && <span id={`letter-${letter}`} className="block scroll-mt-24" aria-hidden="true" />}
                <dt className="font-display text-[19px] font-semibold text-paper">{t.term}</dt>
                <dd className="m-0 mt-1.5 text-[16px] leading-[1.65] text-body">{t.definition}</dd>
                <dd className="m-0 mt-2 flex flex-wrap gap-x-3 text-[13px]">
                  <span className="text-muted">See it in</span>
                  {t.sketches.map((slug) => (
                    <Link key={slug} href={`/sketches/${slug}`} className="text-lime hover:underline">
                      {getSketch(slug).title}
                    </Link>
                  ))}
                </dd>
              </div>
            );
          })}
        </dl>
      </Container>
    </>
  );
}
