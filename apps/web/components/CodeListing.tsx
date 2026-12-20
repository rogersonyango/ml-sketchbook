interface Props {
  lines: readonly string[];
  /** 1-based line to light up, or null. */
  active: number | null;
  /** What that line just did, shown under the listing. */
  note: string;
  /** Use the warning colour (the run broke). */
  warn?: boolean;
  /** Shown in place of "line N" when no line is active. */
  idle?: string;
}

/** An algorithm's listing, with the line that produced the current step lit up and its result underneath. */
export function CodeListing({ lines, active, note, warn = false, idle = "start" }: Props) {
  return (
    <div className="overflow-hidden rounded-xl border border-rule bg-code font-mono text-[12.5px]">
      <pre className="m-0 overflow-x-auto py-4 leading-[1.8] text-body">
        <code>
          {lines.map((text, i) => {
            const n = i + 1;
            const on = n === active;
            return (
              <span
                key={n}
                className={`block whitespace-pre border-l-[3px] pl-[13px] pr-4 ${
                  on ? (warn ? "border-warn bg-warn/10 text-paper" : "border-lime bg-lime/10 text-paper") : "border-transparent"
                }`}
              >
                <span className={`mr-2.5 inline-block w-4 text-right ${on ? (warn ? "text-warn" : "text-lime") : "text-muted"}`}>{n}</span>
                {text}
              </span>
            );
          })}
        </code>
      </pre>
      <div className={`border-t border-rule px-4 py-2.5 ${warn ? "text-warn" : "text-lime"}`}>
        <span className="text-muted">{active ? `line ${active} · ` : `${idle} · `}</span>
        {note}
      </div>
    </div>
  );
}
