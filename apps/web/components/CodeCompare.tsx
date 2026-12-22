import { DESCEND_LISTING, LINE } from "@ml-sketchbook/core";
import { sketches, site } from "@/lib/site";

/** The notebook's version of the same loop, line for line. */
const PYTHON = [
  "def descend(f, theta, eta, steps):",
  "    for t in range(steps):",
  "        g = f.grad(theta)",
  "        theta = theta - eta * g",
  "        yield theta",
];

function Listing({ file, href, lines, active }: { file: string; href: string; lines: readonly string[]; active: number }) {
  return (
    <div className="min-w-0 bg-code">
      <a href={href} className="block border-b border-rule px-4 py-2.5 font-mono text-[12px] text-muted hover:text-lime">
        {file} ↗
      </a>
      <pre className="m-0 overflow-x-auto py-3.5 font-mono text-[13.5px] leading-[1.85] text-body">
        <code>
          {lines.map((line, i) => (
            <span
              key={i}
              className={`block whitespace-pre px-4 ${i + 1 === active ? "border-l-[3px] border-lime bg-lime/10 pl-[13px] text-paper" : ""}`}
            >
              {line || " "}
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
}

/** TypeScript next to NumPy: the strongest case for trusting the sketches. */
export function CodeCompare() {
  const gd = sketches[0];
  return (
    <div className="overflow-hidden rounded-[14px] border border-rule">
      <div className="grid md:grid-cols-2 md:divide-x md:divide-rule">
        <Listing file={gd.source} href={site.sourceUrl(gd.source)} lines={DESCEND_LISTING} active={LINE.update} />
        <div className="border-t border-rule md:border-t-0">
          <Listing file={`notebooks/${gd.notebook}`} href={site.notebookUrl(gd.notebook)} lines={PYTHON} active={4} />
        </div>
      </div>
      <div className="flex flex-wrap justify-between gap-3 border-t border-rule bg-panel px-4 py-3 font-mono text-[13px]">
        <span className="text-lime">✓ same numbers to 12 decimal places</span>
        <span className="text-muted">checked by the tests on every push</span>
      </div>
    </div>
  );
}
