import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { Container, PageHeader } from "@/components/ui";
import { site, sketches } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  path: "/resources",
  title: "Resources",
  description: "The NumPy notebook behind every sketch, the glossary, and further reading.",
});

const reading = [
  {
    title: "An Introduction to Statistical Learning",
    by: "James, Witten, Hastie, Tibshirani",
    note: "Clustering, PCA and trees, explained carefully. Free to read online.",
    href: "https://www.statlearning.com/",
  },
  {
    title: "Deep Learning",
    by: "Goodfellow, Bengio, Courville",
    note: "The optimisation chapters go much deeper into gradient descent. Free to read online.",
    href: "https://www.deeplearningbook.org/",
  },
  {
    title: "Why Momentum Really Works",
    by: "Gabriel Goh, Distill",
    note: "An interactive essay on the zig-zag problem from Sketch 01, and how momentum fixes it.",
    href: "https://distill.pub/2017/momentum/",
  },
  {
    title: "The Illustrated Transformer",
    by: "Jay Alammar",
    note: "Where to go after the attention sketch: the whole transformer, one picture at a time.",
    href: "https://jalammar.github.io/illustrated-transformer/",
  },
  {
    title: "Attention Is All You Need",
    by: "Vaswani et al., 2017",
    note: "The paper that introduced the transformer and scaled dot-product attention.",
    href: "https://arxiv.org/abs/1706.03762",
  },
  {
    title: "scikit-learn user guide",
    by: "scikit-learn",
    note: "What to use once you've seen how the algorithms work. The notebooks check their answers against it.",
    href: "https://scikit-learn.org/stable/user_guide.html",
  },
];

const h2 = "mb-2 mt-0 font-display text-[28px] font-semibold tracking-[-0.02em]";

export default function ResourcesPage() {
  return (
    <>
      <PageHeader title="Resources" lede="The notebook behind every sketch, the glossary, and where to read next." />
      <Container className="pb-24 pt-12">
        <section id="notebooks" className="scroll-mt-24">
          <h2 className={h2}>Notebooks</h2>
          <p className="mb-6 mt-0 max-w-[680px] text-[16px] leading-[1.6] text-body">
            Every sketch has a NumPy notebook that builds the same algorithm from scratch. Open one in Colab to run it in your
            browser, with nothing to install.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-[15px]">
              <thead>
                <tr className="text-left font-mono text-[12px] text-muted">
                  <th className="border-b border-edge py-2.5 pr-3 font-normal">#</th>
                  <th className="border-b border-edge px-3 py-2.5 font-normal">Sketch</th>
                  <th className="border-b border-edge px-3 py-2.5 font-normal">Notebook</th>
                  <th className="border-b border-edge py-2.5 pl-3 text-right font-normal">Open</th>
                </tr>
              </thead>
              <tbody>
                {sketches.map((s) => (
                  <tr key={s.slug}>
                    <td className="border-b border-rule py-4 pr-3 font-mono text-lime">{s.number}</td>
                    <td className="border-b border-rule px-3 py-4">
                      <Link href={`/sketches/${s.slug}`} className="font-display text-[17px] font-semibold text-paper hover:text-lime">
                        {s.title}
                      </Link>
                    </td>
                    <td className="border-b border-rule px-3 py-4 font-mono text-[13px] text-body">{s.notebook}</td>
                    <td className="border-b border-rule py-4 pl-3 text-right">
                      <a href={site.colabUrl(s.notebook)} className="mr-4 text-lime hover:underline">Colab ↗</a>
                      <a href={site.notebookUrl(s.notebook)} className="text-body hover:text-lime">GitHub ↗</a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="pt-16">
          <h2 className={h2}>Glossary</h2>
          <p className="m-0 max-w-[680px] text-[16px] leading-[1.6] text-body">
            Plain definitions of every term the lessons use. <Link href="/glossary" className="text-lime hover:underline">Open the glossary →</Link>
          </p>
        </section>

        <section id="reading" className="scroll-mt-24 pt-16">
          <h2 className={h2}>Further reading</h2>
          <ul className="m-0 mt-6 grid list-none gap-4 p-0 md:grid-cols-2">
            {reading.map((r) => (
              <li key={r.href}>
                <a href={r.href} className="flex h-full flex-col gap-1.5 rounded-xl border border-rule p-5 text-paper hover:border-construct hover:text-paper">
                  <span className="font-display text-[18px] font-semibold">{r.title} ↗</span>
                  <span className="font-mono text-[12px] text-muted">{r.by}</span>
                  <span className="text-[15px] leading-[1.55] text-body">{r.note}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      </Container>
    </>
  );
}
