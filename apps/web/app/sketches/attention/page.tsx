import type { Metadata } from "next";
import { SketchHeader } from "@/components/SketchHeader";
import { AttentionSketch } from "@/components/AttentionSketch";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Attention",
  description: "See scaled dot-product attention one step at a time: drag word vectors, rotate the query matrix, add a causal mask, and find out why transformers need positions.",
};

const NOTEBOOK = "05_attention.ipynb";

export default function AttentionPage() {
  return (
    <div className="bg-grid min-h-screen">
      <div className="mx-auto max-w-[1240px] px-6 pb-16 sm:px-8">
        <SketchHeader number="05" title="Attention" notebook={NOTEBOOK} source="packages/core/src/attention.ts" />

        <h1 className="mb-1.5 mt-7 font-display text-[40px] font-bold tracking-[-0.03em]">Attention</h1>
        <p className="mb-3 mt-0 max-w-[700px] text-base leading-[1.55] text-body">
          For every word, attention scores how well its query lines up with every word&apos;s key, turns those scores into
          weights with softmax, and mixes the words together in those proportions. Click a word to see where its attention
          goes; drag any arrow to move a word.
        </p>
        <p className="mb-6 mt-0 max-w-[700px] border-l-2 border-edge pl-3 text-[14px] leading-[1.55] text-muted">
          These word vectors are hand-placed 2D toys, so the pictures stay readable. Real models learn vectors with hundreds
          of dimensions. The mechanism is the real one; the numbers are made up.
        </p>

        <AttentionSketch />

        <section className="mt-12 grid gap-8 border-t border-rule pt-8 text-[15px] leading-[1.65] text-body md:grid-cols-3">
          <div>
            <h2 className="mb-2 mt-0 font-display text-lg font-semibold text-paper">What you&apos;re looking at</h2>
            <p className="m-0">
              Blue arrows are the words (here they double as keys and values). The lime arrow is the focused word&apos;s
              query: W_q rotates and stretches it. A word attends most to the keys its query points along. The matrix shows
              every word at once.
            </p>
          </div>
          <div>
            <h2 className="mb-2 mt-0 font-display text-lg font-semibold text-paper">Why positions matter</h2>
            <p className="m-0">
              Attention only compares vectors. It never sees where a word sits, so the two &ldquo;the&rdquo;s are
              indistinguishable and shuffling the sentence changes nothing. Adding a different vector for each position gives
              it word order. The causal mask is how GPT-style models stop a word looking ahead.
            </p>
          </div>
          <div>
            <h2 className="mb-2 mt-0 font-display text-lg font-semibold text-paper">Check it yourself</h2>
            <p className="m-0">
              The <a href={site.notebookUrl(NOTEBOOK)} className="text-lime underline-offset-4 hover:underline">NumPy notebook</a>{" "}
              computes the same thing, checks it against a plain loop version (and PyTorch, if you have it), and proves the
              shuffle result. The tests compare every score, weight and output here against it.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
