import { DESCEND_LISTING, type DescentEvent } from "@ml-sketchbook/core";
import { fmtVec } from "@/lib/format";

/** The algorithm, with the line that produced the current event lit up and its value underneath. */
export function CodeListing({ event }: { event: DescentEvent }) {
  const warn = event.phase === "diverged";
  const note =
    event.phase === "grad" && event.g
      ? `g = ${fmtVec(event.g)}`
      : event.phase === "update"
        ? `θ = ${fmtVec(event.theta)}`
        : warn
          ? "θ ran off to infinity"
          : "θ₀ is where we start";

  return (
    <div className="overflow-hidden rounded-xl border border-rule bg-code font-mono text-[13px]">
      <pre className="m-0 overflow-x-auto py-4 leading-[1.8] text-body">
        <code>
          {DESCEND_LISTING.map((text, i) => {
            const n = i + 1;
            const active = n === event.line;
            return (
              <span
                key={n}
                className={`block whitespace-pre border-l-[3px] pl-[13px] pr-4 ${
                  active ? (warn ? "border-warn bg-warn/10 text-paper" : "border-lime bg-lime/10 text-paper") : "border-transparent"
                }`}
              >
                <span className={`mr-3 inline-block w-4 text-right ${active ? (warn ? "text-warn" : "text-lime") : "text-muted"}`}>{n}</span>
                {text}
              </span>
            );
          })}
        </code>
      </pre>
      <div className={`border-t border-rule px-4 py-2.5 ${warn ? "text-warn" : "text-lime"}`}>
        <span className="text-muted">{event.line ? `line ${event.line} · ` : "start · "}</span>
        {note}
      </div>
    </div>
  );
}
