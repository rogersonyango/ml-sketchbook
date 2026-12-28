import type { Metadata } from "next";
import { LessonLayout } from "@/components/LessonLayout";
import { KMeansSketch } from "@/components/KMeansSketch";
import { getSketch } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";
import Intuition from "@/content/lessons/k-means/intuition.mdx";
import Maths from "@/content/lessons/k-means/maths.mdx";
import Code from "@/content/lessons/k-means/code.mdx";

const sketch = getSketch("k-means");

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
      slug="k-means"
      lede={
        <p className="m-0">
          Put k centres down anywhere. Every point joins its nearest centre, then every centre moves to the middle of its points. Repeat until nothing moves. Drag the rings to choose where the centres start.
        </p>
      }
      sketch={<KMeansSketch />}
      intuition={<Intuition />}
      maths={<Maths />}
      code={<Code />}
    />
  );
}
