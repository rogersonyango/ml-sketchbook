import type { MDXComponents } from "mdx/types";
import Link from "next/link";
import { KMeansOutcomes } from "@/components/KMeansOutcomes";
import { Formula, Listing, Term, TryIt } from "@/components/mdx";

/** How lesson and post MDX renders. Required by @next/mdx in the App Router. */
export function useMDXComponents(components: MDXComponents): MDXComponents {
  return {
    h2: (props) => <h2 className="mb-3 mt-10 font-display text-[24px] font-semibold tracking-[-0.015em] text-paper first:mt-0" {...props} />,
    h3: (props) => <h3 className="mb-2 mt-8 font-display text-[19px] font-semibold text-paper" {...props} />,
    p: (props) => <p className="my-4 text-[17px] leading-[1.7] text-body" {...props} />,
    ul: (props) => <ul className="my-4 list-disc space-y-2 pl-6 text-[17px] leading-[1.7] text-body marker:text-construct" {...props} />,
    ol: (props) => <ol className="my-4 list-decimal space-y-2 pl-6 text-[17px] leading-[1.7] text-body marker:text-muted" {...props} />,
    strong: (props) => <strong className="font-semibold text-paper" {...props} />,
    code: (props) => <code className="rounded bg-well px-1.5 py-0.5 font-mono text-[0.88em] text-paper" {...props} />,
    pre: (props) => (
      <pre className="my-6 overflow-x-auto rounded-[10px] bg-code px-5 py-4 text-[14px] leading-[1.75] [&>code]:bg-transparent [&>code]:p-0 [&>code]:text-[1em]" {...props} />
    ),
    a: ({ href = "", ...props }) =>
      href.startsWith("/") ? (
        <Link href={href} className="text-lime underline-offset-4 hover:underline" {...props} />
      ) : (
        <a href={href} className="text-lime underline-offset-4 hover:underline" {...props} />
      ),
    Term,
    Formula,
    TryIt,
    Listing,
    KMeansOutcomes,
    ...components,
  };
}
