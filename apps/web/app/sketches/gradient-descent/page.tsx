import type { Metadata } from "next";
import { LessonLayout } from "@/components/LessonLayout";
import { GradientDescentSketch } from "@/components/GradientDescentSketch";
import { getSketch } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";
import Intuition from "@/content/lessons/gradient-descent/intuition.mdx";
import Maths from "@/content/lessons/gradient-descent/maths.mdx";
import Code from "@/content/lessons/gradient-descent/code.mdx";

const sketch = getSketch("gradient-descent");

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
      slug="gradient-descent"
      lede={
        <p className="m-0">
          Each step moves θ a little way downhill, against the gradient. Drag the start point, then try a learning rate that&apos;s too big.
        </p>
      }
      sketch={<GradientDescentSketch />}
      intuition={<Intuition />}
      maths={<Maths />}
      code={<Code />}
    />
  );
}
