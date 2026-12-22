import Link from "next/link";
import * as core from "@ml-sketchbook/core";
import { getTerm, inlineTerm } from "@/lib/glossary";

/** A glossary term: underlined, with its definition on hover, linking to the glossary. */
export function Term({ id, children }: { id: string; children?: React.ReactNode }) {
  const t = getTerm(id);
  return (
    <Link
      href={`/glossary#${t.id}`}
      title={t.definition}
      className="text-paper underline decoration-lime/60 decoration-dotted decoration-1 underline-offset-[5px] hover:text-lime hover:decoration-lime"
    >
      {children ?? inlineTerm(t)}
    </Link>
  );
}

/** A displayed formula. */
export function Formula({ children, note }: { children: React.ReactNode; note?: React.ReactNode }) {
  return (
    <div className="my-6 rounded-[10px] bg-code px-5 py-4">
      <div className="overflow-x-auto whitespace-nowrap font-mono text-[16px] text-paper">{children}</div>
      {note && <div className="mt-2 text-[13px] text-muted">{note}</div>}
    </div>
  );
}

/** "Try it": points at a control or preset in the sketch above. */
export function TryIt({ children }: { children: React.ReactNode }) {
  return (
    <aside className="my-6 rounded-r-[10px] border-l-2 border-warn bg-well px-[18px] py-4 text-[15px] leading-[1.6] text-body">
      <strong className="text-paper">Try it: </strong>
      {children}
    </aside>
  );
}

const listings = {
  descend: core.DESCEND_LISTING,
  kmeans: core.KMEANS_LISTING,
  pca: core.PCA_LISTING,
  tree: core.TREE_LISTING,
  attention: core.ATTENTION_LISTING,
} as const;

/** One of the core listings, with chosen lines highlighted. Line numbers match the sketch's code panel. */
export function Listing({ name, highlight = [] }: { name: keyof typeof listings; highlight?: number[] }) {
  const lines = listings[name];
  return (
    <pre className="my-6 overflow-x-auto rounded-[10px] bg-code py-3.5 font-mono text-[13.5px] leading-[1.85] text-body">
      <code>
        {lines.map((line, i) => {
          const n = i + 1;
          const on = highlight.includes(n);
          return (
            <span key={n} className={`block whitespace-pre px-4 ${on ? "border-l-[3px] border-lime bg-lime/10 pl-[13px] text-paper" : ""}`}>
              <span className={`mr-4 inline-block w-4 text-right ${on ? "text-lime" : "text-construct"}`}>{n}</span>
              {line}
            </span>
          );
        })}
      </code>
    </pre>
  );
}
