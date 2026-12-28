import type { Metadata } from "next";
import { LessonLayout } from "@/components/LessonLayout";
import { AttentionSketch } from "@/components/AttentionSketch";
import { getSketch } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";
import Intuition from "@/content/lessons/attention/intuition.mdx";
import Maths from "@/content/lessons/attention/maths.mdx";
import Code from "@/content/lessons/attention/code.mdx";

const sketch = getSketch("attention");

export const metadata: Metadata = pageMetadata({
  path: `/sketches/${sketch.slug}`,
  title: sketch.searchTitle,
  description: sketch.description,
  type: "article",
  image: `/sketches/${sketch.slug}/opengraph-image`,
  imageAlt: `${sketch.title}: an interactive sketch on ML Sketchbook`,
});

export default function Page() {
  return (
    <LessonLayout
      slug="attention"
      lede={
        <p className="m-0">
          For every word, attention scores how well its query lines up with every word&apos;s key, turns those scores into weights with softmax, and mixes the words together in those proportions. Click a word to see where its attention goes; drag any arrow to move a word.
        </p>
      }
      sketch={<AttentionSketch />}
      intuition={<Intuition />}
      maths={<Maths />}
      code={<Code />}
    />
  );
}
