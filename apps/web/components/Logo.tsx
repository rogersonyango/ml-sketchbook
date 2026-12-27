/**
 * The ML mark: a finished M beside an L that's still being drawn. The inked part of the L
 * runs from its foot up to the pen point; the rest of the stem is a trace.
 *
 * There are three drawings, because fine detail blurs when it's small:
 *  - large (64 px and up): guide lines and a dotted trace
 *  - standard (24 to 63 px): heavier strokes, no guides, a solid grey trace
 *  - small (under 24 px): square ends and no pen point, in app/icon.svg only
 */
export type LogoPalette = {
  letter: string;
  inked: string;
  /** The centre of the pen point. The same as `inked` on dark; lime on light. */
  pen: string;
  trace: string;
  guide: string;
};

const themed: LogoPalette = {
  letter: "rgb(var(--paper))",
  inked: "rgb(var(--lime))",
  pen: "rgb(var(--mark))",
  trace: "rgb(var(--trace))",
  guide: "rgb(var(--construct))",
};

/** Fixed colours, for images that can't read the site's CSS variables. */
export const darkLogoPalette: LogoPalette = {
  letter: "#ECEAE4",
  inked: "#C3EE4F",
  pen: "#C3EE4F",
  trace: "#8A8983",
  guide: "#4A4C50",
};

/**
 * The SVG itself. The social-card renderer can't call components inside an SVG,
 * so this is a plain function that both the site and the cards call.
 */
export function logoSvg(size: number, c: LogoPalette = themed, large = size >= 64) {
  const line = { fill: "none", strokeWidth: large ? 4 : 4.8, strokeLinecap: "round", strokeLinejoin: "round" } as const;

  if (large) {
    return (
      <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
        <path d="M0 8 H48" stroke={c.guide} strokeWidth="1" strokeDasharray="2 2" />
        <path d="M0 40 H48" stroke={c.guide} strokeWidth="1" strokeDasharray="2 2" />
        <path d="M5 40 V8 L14.5 24 L24 8 V40" stroke={c.letter} {...line} />
        <circle cx="33" cy="7.15" r="1.15" fill={c.trace} />
        <circle cx="33" cy="10.4" r="1.15" fill={c.trace} />
        <circle cx="33" cy="13.65" r="1.15" fill={c.trace} />
        <path d="M43 40 H33 V19.5" stroke={c.inked} {...line} />
        <circle cx="33" cy="19.5" r="3.5" fill={c.inked} />
        <circle cx="33" cy="19.5" r="1.96" fill={c.pen} />
      </svg>
    );
  }

  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <path d="M5 40.5 V7.5 L14.5 24 L24 7.5 V40.5" stroke={c.letter} {...line} />
      <path d="M34 7.5 V20" stroke={c.trace} {...line} />
      <path d="M43 40.5 H34 V20" stroke={c.inked} {...line} />
      <circle cx="34" cy="20" r="3.8" fill={c.inked} />
      <circle cx="34" cy="20" r="2.13" fill={c.pen} />
    </svg>
  );
}

/** The mark with the name beside it. The mark already spells "ML", so only screen readers get those letters as text. */
export function Logo({ size, className }: { size: number; className: string }) {
  return (
    <>
      {logoSvg(size)}
      <span className={`font-display font-semibold tracking-[-0.01em] ${className}`}>
        <span className="sr-only">ML </span>Sketchbook
      </span>
    </>
  );
}
