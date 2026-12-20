import type { Metadata } from "next";
import { SketchHeader } from "@/components/SketchHeader";
import { DecisionTreeSketch } from "@/components/DecisionTreeSketch";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Decision trees",
  description: "Watch a decision tree grow one question at a time, then let it overfit, underfit, or meet a boundary it can't draw.",
};

const NOTEBOOK = "04_decision_trees.ipynb";

export default function DecisionTreesPage() {
  return (
    <div className="bg-grid min-h-screen">
      <div className="mx-auto max-w-[1240px] px-6 pb-16 sm:px-8">
        <SketchHeader number="04" title="Decision trees" notebook={NOTEBOOK} source="packages/core/src/decision-tree.ts" />

        <h1 className="mb-1.5 mt-7 font-display text-[40px] font-bold tracking-[-0.03em]">Decision trees</h1>
        <p className="mb-6 mt-0 max-w-[680px] text-base leading-[1.55] text-body">
          A tree classifies a point by asking yes/no questions like &ldquo;is x below 4.5?&rdquo;. To grow one, try every
          possible question, keep the one that leaves both halves purest, and repeat on each half. Click the plot to add
          points and watch the tree change.
        </p>

        <DecisionTreeSketch />

        <section className="mt-12 grid gap-8 border-t border-rule pt-8 text-[15px] leading-[1.65] text-body md:grid-cols-3">
          <div>
            <h2 className="mb-2 mt-0 font-display text-lg font-semibold text-paper">What you&apos;re looking at</h2>
            <p className="m-0">
              Each line on the plot is one question, cutting its region in two. Shaded boxes are leaves, coloured by the class
              they predict. The tree below grows in step: hover a node to see the region it&apos;s responsible for.
            </p>
          </div>
          <div>
            <h2 className="mb-2 mt-0 font-display text-lg font-semibold text-paper">How it picks a question</h2>
            <p className="m-0">
              Gini impurity scores a group by how mixed it is: 0 when every point shares a class, 0.5 for a 50/50 split. The
              tree tries every threshold on x and on y, and keeps the one with the lowest average Gini across the two halves.
            </p>
          </div>
          <div>
            <h2 className="mb-2 mt-0 font-display text-lg font-semibold text-paper">Check it yourself</h2>
            <p className="m-0">
              The <a href={site.notebookUrl(NOTEBOOK)} className="text-lime underline-offset-4 hover:underline">NumPy notebook</a>{" "}
              grows the same trees and matches scikit-learn&apos;s accuracy and leaf count. The tests regrow its trees here and
              compare every node, down to the exact threshold.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
