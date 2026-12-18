import type { Metadata } from "next";
import { SketchHeader } from "@/components/SketchHeader";
import { GradientDescentSketch } from "@/components/GradientDescentSketch";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Gradient descent",
  description: "Watch gradient descent walk down a narrow valley, then push the learning rate until it breaks.",
};

const NOTEBOOK = "01_gradient_descent.ipynb";

export default function GradientDescentPage() {
  return (
    <div className="bg-grid min-h-screen">
      <div className="mx-auto max-w-[1240px] px-6 pb-16 sm:px-8">
        <SketchHeader number="01" title="Gradient descent" notebook={NOTEBOOK} source="packages/core/src/gradient-descent.ts" />

        <h1 className="mb-1.5 mt-7 font-display text-[40px] font-bold tracking-[-0.03em]">Gradient descent</h1>
        <p className="mb-6 mt-0 max-w-[640px] text-base leading-[1.55] text-body">
          Each step moves θ a little way downhill, against the gradient. Drag the start point, then try a learning rate
          that&apos;s too big.
        </p>

        <GradientDescentSketch />

        <section className="mt-12 grid gap-8 border-t border-rule pt-8 text-[15px] leading-[1.65] text-body md:grid-cols-3">
          <div>
            <h2 className="mb-2 mt-0 font-display text-lg font-semibold text-paper">What you&apos;re looking at</h2>
            <p className="m-0">
              The rings are contours of <span className="font-mono text-paper">f(x, y) = x² + 8y²</span>. It&apos;s a valley
              eight times steeper across than along, which is why a fixed step bounces from side to side.
            </p>
          </div>
          <div>
            <h2 className="mb-2 mt-0 font-display text-lg font-semibold text-paper">Why it breaks</h2>
            <p className="m-0">
              Every step multiplies y by (1 − 16η). Once η passes 1/8, that number is below −1 and each bounce is bigger
              than the last.
            </p>
          </div>
          <div>
            <h2 className="mb-2 mt-0 font-display text-lg font-semibold text-paper">Check it yourself</h2>
            <p className="m-0">
              The <a href={site.notebookUrl(NOTEBOOK)} className="text-lime underline-offset-4 hover:underline">NumPy notebook</a>{" "}
              runs the same loop. The test suite replays its runs in TypeScript and checks every point matches.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
