import type { Metadata } from "next";
import { LessonLayout } from "@/components/LessonLayout";
import { DecisionTreeSketch } from "@/components/DecisionTreeSketch";
import { getSketch } from "@/lib/site";
import Intuition from "@/content/lessons/decision-trees/intuition.mdx";
import Maths from "@/content/lessons/decision-trees/maths.mdx";
import Code from "@/content/lessons/decision-trees/code.mdx";

const sketch = getSketch("decision-trees");

export const metadata: Metadata = { title: sketch.title, description: sketch.description };

export default function Page() {
  return (
    <LessonLayout
      slug="decision-trees"
      lede={
        <p className="m-0">
          A tree classifies a point by asking yes/no questions like &ldquo;is x below 4.5?&rdquo;. To grow one, try every possible question, keep the one that leaves both halves purest, and repeat on each half. Click the plot to add points and watch the tree change.
        </p>
      }
      sketch={<DecisionTreeSketch />}
      intuition={<Intuition />}
      maths={<Maths />}
      code={<Code />}
    />
  );
}
