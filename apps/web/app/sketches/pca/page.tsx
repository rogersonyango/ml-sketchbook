import type { Metadata } from "next";
import { SketchHeader } from "@/components/SketchHeader";
import { PCASketch } from "@/components/PCASketch";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "PCA",
  description: "Watch power iteration swing a direction round to the first principal component, then break PCA with an outlier, a round cloud or unscaled features.",
};

const NOTEBOOK = "03_pca.ipynb";

export default function PCAPage() {
  return (
    <div className="bg-grid min-h-screen">
      <div className="mx-auto max-w-[1240px] px-6 pb-16 sm:px-8">
        <SketchHeader number="03" title="PCA" notebook={NOTEBOOK} source="packages/core/src/pca.ts" />

        <h1 className="mb-1.5 mt-7 font-display text-[32px] font-bold tracking-[-0.03em] sm:text-[40px]">Principal component analysis</h1>
        <p className="mb-6 mt-0 max-w-[680px] text-base leading-[1.55] text-body">
          Find the direction your data is most spread out along. Centre it, sum up its spread in a covariance matrix C, then
          keep multiplying a direction by C. Whatever direction you start from, it swings round to the long axis.
        </p>

        <PCASketch />

        <section className="mt-12 grid gap-8 border-t border-rule pt-8 text-[15px] leading-[1.65] text-body md:grid-cols-3">
          <div>
            <h2 className="mb-2 mt-0 font-display text-lg font-semibold text-paper">What you&apos;re looking at</h2>
            <p className="m-0">
              The cross is the mean, the dashed ellipse is what C says about the spread, and the lime arrow is v. Faint lines
              show where v has been. At the end, every point drops onto v: that&apos;s your data in one dimension.
            </p>
          </div>
          <div>
            <h2 className="mb-2 mt-0 font-display text-lg font-semibold text-paper">Why multiplying works</h2>
            <p className="m-0">
              C stretches every direction, but it stretches the long axis the most. Each multiply grows the part of v that
              points along that axis faster than the rest, so after rescaling, v tips further towards it every step.
            </p>
          </div>
          <div>
            <h2 className="mb-2 mt-0 font-display text-lg font-semibold text-paper">Check it yourself</h2>
            <p className="m-0">
              The <a href={site.notebookUrl(NOTEBOOK)} className="text-lime underline-offset-4 hover:underline">NumPy notebook</a>{" "}
              runs the same steps and checks the answer against NumPy&apos;s eigenvectors and scikit-learn. The tests replay its
              runs here, direction by direction.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
