import type { Metadata } from "next";
import { LessonLayout } from "@/components/LessonLayout";
import { PCASketch } from "@/components/PCASketch";
import { getSketch } from "@/lib/site";
import Intuition from "@/content/lessons/pca/intuition.mdx";
import Maths from "@/content/lessons/pca/maths.mdx";
import Code from "@/content/lessons/pca/code.mdx";

const sketch = getSketch("pca");

export const metadata: Metadata = { title: sketch.title, description: sketch.description };

export default function Page() {
  return (
    <LessonLayout
      slug="pca"
      title="Principal component analysis"
      lede={
        <p className="m-0">
          Find the direction your data is most spread out along. Centre it, sum up its spread in a covariance matrix C, then keep multiplying a direction by C. Whatever direction you start from, it swings round to the long axis.
        </p>
      }
      sketch={<PCASketch />}
      intuition={<Intuition />}
      maths={<Maths />}
      code={<Code />}
    />
  );
}
