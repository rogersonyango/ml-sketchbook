/** Small still pictures of each sketch, for cards and the welcome-back hero. Decorative: the card text carries the meaning. */

export interface ThumbPalette {
  blue: string;
  lime: string;
  pink: string;
  paper: string;
  bg: string;
}

/** On the site: follows the light/dark theme. */
const themed: ThumbPalette = {
  blue: "rgb(var(--blue))",
  lime: "rgb(var(--lime))",
  pink: "rgb(var(--pink))",
  paper: "rgb(var(--paper))",
  bg: "rgb(var(--figbg))",
};

/** On social cards, which are always dark and can't read CSS variables. */
export const darkThumbPalette: ThumbPalette = { blue: "#79AFD3", lime: "#C3EE4F", pink: "#E38BA8", paper: "#ECEAE4", bg: "#121315" };

function Descent({ c }: { c: ThumbPalette }) {
  return (
    <g>
      <g fill="none" stroke={c.blue}>
        {[33, 67, 100, 133, 167].map((rx, i) => (
          <ellipse key={rx} cx="200" cy="95" rx={rx} ry={rx * 0.355} strokeOpacity={0.85 - i * 0.16} />
        ))}
      </g>
      <polyline points="33,40 67,136 93,78 115,113 132,92 145,105 156,97 165,101 172,99" fill="none" stroke={c.lime} strokeWidth="2.5" />
      <circle cx="33" cy="40" r="5" fill={c.bg} stroke={c.paper} strokeWidth="2" />
    </g>
  );
}

function KMeans({ c }: { c: ThumbPalette }) {
  const groups: [string, [number, number][]][] = [
    [c.lime, [[110, 92], [98, 88], [128, 90], [140, 68], [106, 70], [90, 80], [118, 118], [126, 56]]],
    [c.blue, [[276, 61], [262, 92], [268, 40], [280, 66], [248, 55], [260, 72], [306, 58]]],
    [c.pink, [[220, 156], [228, 146], [176, 166], [180, 157], [206, 168], [198, 162]]],
  ];
  return (
    <g>
      {groups.map(([c, pts]) => (
        <g key={c} fill={c}>
          {pts.map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="4" />
          ))}
        </g>
      ))}
      <g fill="none" stroke={c.paper} strokeWidth="2">
        <path d="M108 74 l9 9 m0 -9 l-9 9" />
        <path d="M264 58 l9 9 m0 -9 l-9 9" />
        <path d="M196 152 l9 9 m0 -9 l-9 9" />
      </g>
    </g>
  );
}

function PCA({ c }: { c: ThumbPalette }) {
  const pts = [
    [241, 73], [167, 119], [162, 104], [147, 147], [175, 129], [222, 79], [243, 77], [198, 71],
    [211, 105], [238, 93], [295, 52], [311, 30], [108, 160], [194, 110],
  ];
  return (
    <g>
      <ellipse cx="200" cy="95" rx="140" ry="44" transform="rotate(-28 200 95)" fill={c.blue} fillOpacity="0.06" stroke={c.blue} strokeOpacity="0.5" strokeDasharray="5 5" />
      <g fill={c.blue}>
        {pts.map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="3.5" />
        ))}
      </g>
      <line x1="200" y1="95" x2="300" y2="42" stroke={c.lime} strokeWidth="3" />
      <circle cx="300" cy="42" r="5" fill={c.lime} />
    </g>
  );
}

function Tree({ c }: { c: ThumbPalette }) {
  return (
    <g>
      <rect x="40" y="20" width="140" height="90" fill={c.lime} fillOpacity="0.14" />
      <rect x="180" y="20" width="180" height="150" fill={c.blue} fillOpacity="0.13" />
      <rect x="40" y="110" width="140" height="60" fill={c.blue} fillOpacity="0.13" />
      <rect x="290" y="20" width="70" height="60" fill={c.lime} fillOpacity="0.14" />
      <line x1="180" y1="20" x2="180" y2="170" stroke={c.paper} strokeWidth="2" />
      <g stroke={c.paper} strokeOpacity="0.6" strokeWidth="1.5">
        <line x1="40" y1="110" x2="180" y2="110" />
        <line x1="290" y1="20" x2="290" y2="80" />
        <line x1="290" y1="80" x2="360" y2="80" />
      </g>
      <g fill={c.lime}>
        <rect x="76" y="46" width="7" height="7" />
        <rect x="120" y="70" width="7" height="7" />
        <rect x="150" y="36" width="7" height="7" />
        <rect x="318" y="44" width="7" height="7" />
      </g>
      <g fill={c.blue}>
        <circle cx="230" cy="60" r="4" />
        <circle cx="270" cy="130" r="4" />
        <circle cx="90" cy="140" r="4" />
        <circle cx="330" cy="140" r="4" />
      </g>
    </g>
  );
}

const weights = [
  [0.07, 0.48, 0.03, 0.04, 0.07, 0.31],
  [0.02, 0.03, 0.93, 0.02, 0.02, 0.02],
  [0.16, 0.02, 0.06, 0.61, 0.16, 0.02],
  [0.11, 0.4, 0.02, 0.05, 0.11, 0.32],
  [0.07, 0.48, 0.03, 0.04, 0.07, 0.31],
  [0.02, 0.13, 0.75, 0.02, 0.02, 0.07],
];

function Attention({ c }: { c: ThumbPalette }) {
  return (
    <g transform="translate(116 12)" fill={c.lime}>
      {weights.map((row, i) =>
        row.map((w, j) => <rect key={`${i}-${j}`} x={j * 28} y={i * 28} width="26" height="26" fillOpacity={Math.max(0.04, w)} />),
      )}
    </g>
  );
}

const pictures: Record<string, (props: { c: ThumbPalette }) => JSX.Element> = {
  "gradient-descent": Descent,
  "k-means": KMeans,
  pca: PCA,
  "decision-trees": Tree,
  attention: Attention,
};

/** The bare drawing at a fixed size, for places without CSS (social cards). */
export function SketchPicture({
  slug,
  width,
  height,
  palette = darkThumbPalette,
}: {
  slug: string;
  width: number;
  height: number;
  palette?: ThumbPalette;
}) {
  const Picture = pictures[slug];
  return (
    <svg viewBox="0 0 400 190" width={width} height={height}>
      {/* Called directly: the social-card renderer only understands plain SVG elements. */}
      {Picture ? Picture({ c: palette }) : null}
    </svg>
  );
}

export function SketchThumb({ slug, className = "", dim = false }: { slug: string; className?: string; dim?: boolean }) {
  const Picture = pictures[slug];
  return (
    <svg viewBox="0 0 400 190" className={`block h-auto w-full ${dim ? "opacity-50" : ""} ${className}`} aria-hidden="true">
      {Picture ? <Picture c={themed} /> : null}
    </svg>
  );
}
