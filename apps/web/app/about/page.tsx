import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { Container, PageHeader } from "@/components/ui";
import { site } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  path: "/about",
  title: "About",
  description: "What ML Sketchbook is, how it's built, and who makes it.",
});

const p = "my-4 text-[17px] leading-[1.7] text-body";
const h2 = "mb-3 mt-12 font-display text-[24px] font-semibold text-paper";

export default function AboutPage() {
  return (
    <>
      <PageHeader title="About" lede={site.tagline} />
      <Container className="pb-24 pt-10">
        <div className="max-w-[700px]">
          <h2 className={`${h2} mt-0`}>What this is</h2>
          <p className={p}>
            ML Sketchbook is a set of interactive sketches of machine learning algorithms. Each one shows an algorithm working,
            lets you push it around, and gives you presets that make it fail, because watching something break is one of the
            fastest ways to understand it.
          </p>
          <h2 className={h2}>How it&apos;s built</h2>
          <p className={p}>
            Every algorithm is written from scratch in TypeScript and runs in your browser. The code panel beside each sketch
            is the code that&apos;s actually running. Each one also has a NumPy notebook that builds the same thing, and the test
            suite checks that the two produce the same numbers.
          </p>
          <p className={p}>
            The site is built with Next.js. Your progress is saved in your own browser, so nothing needs an account.
          </p>
          <h2 className={h2}>Who makes it</h2>
          <p className={p}>
            ML Sketchbook is made by <a href="https://github.com/rogersonyango" className="text-lime hover:underline">Rogers Onyango</a>.
            It&apos;s open source under the MIT licence, and contributions are welcome.{" "}
            <Link href="/contribute" className="text-lime hover:underline">Here&apos;s how to help</Link>.
          </p>
        </div>
      </Container>
    </>
  );
}
