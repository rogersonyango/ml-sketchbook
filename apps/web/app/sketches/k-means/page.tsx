import type { Metadata } from "next";
import { SketchHeader } from "@/components/SketchHeader";
import { KMeansSketch } from "@/components/KMeansSketch";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "K-means",
  description: "Watch K-means assign and move its centres, then give it a bad start, too many clusters or the wrong shape of data.",
};

const NOTEBOOK = "02_kmeans.ipynb";

export default function KMeansPage() {
  return (
    <div className="bg-grid min-h-screen">
      <div className="mx-auto max-w-[1240px] px-6 pb-16 sm:px-8">
        <SketchHeader number="02" title="K-means" notebook={NOTEBOOK} source="packages/core/src/kmeans.ts" />

        <h1 className="mb-1.5 mt-7 font-display text-[40px] font-bold tracking-[-0.03em]">K-means</h1>
        <p className="mb-6 mt-0 max-w-[660px] text-base leading-[1.55] text-body">
          Put k centres down anywhere. Every point joins its nearest centre, then every centre moves to the middle of its
          points. Repeat until nothing moves. Drag the rings to choose where the centres start.
        </p>

        <KMeansSketch />

        <section className="mt-12 grid gap-8 border-t border-rule pt-8 text-[15px] leading-[1.65] text-body md:grid-cols-3">
          <div>
            <h2 className="mb-2 mt-0 font-display text-lg font-semibold text-paper">What you&apos;re looking at</h2>
            <p className="m-0">
              The numbered circles are the centres, and the shading shows which centre is nearest to each part of the plane.
              Thin lines show each point joining its centre; the dashed trails show where each centre has been.
            </p>
          </div>
          <div>
            <h2 className="mb-2 mt-0 font-display text-lg font-semibold text-paper">Why it always stops</h2>
            <p className="m-0">
              Both steps can only lower the inertia, the total squared distance from points to their centre, and there are
              only so many ways to split the points. So it must stop. It just isn&apos;t guaranteed to stop at the best split.
            </p>
          </div>
          <div>
            <h2 className="mb-2 mt-0 font-display text-lg font-semibold text-paper">Check it yourself</h2>
            <p className="m-0">
              The <a href={site.notebookUrl(NOTEBOOK)} className="text-lime underline-offset-4 hover:underline">NumPy notebook</a>{" "}
              builds these datasets, runs the same loop, and checks it against scikit-learn. The tests replay its runs here
              and compare every assignment.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
