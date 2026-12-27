"use client";

import { useId, useState } from "react";
import json from "@/content/insights/data/elbow.json";
import { Choices, PostFigure } from "./figure";

type Name = "clear" | "overlapping" | "none";
interface Dataset {
  points: number[][];
  labels: string[];
  centres: number[][][];
  inertia: number[];
  silhouette: (number | null)[];
  ch: (number | null)[];
  gap: number[];
  /** What the gap statistic's usual rule picks: the first k that's within one standard error of the next. */
  gapRule: number;
}
const data = json.datasets as unknown as Record<Name, Dataset>;

const options: { value: Name; label: string }[] = [
  { value: "clear", label: "Four clear groups" },
  { value: "overlapping", label: "Five overlapping groups" },
  { value: "none", label: "No groups" },
];

const PX = 56;
const W = 10 * PX;
const H = 6 * PX;
const K_MAX = 10;
const colour = (j: number) => `rgb(var(--cat${(j % 6) + 1}))`;

const best = (scores: (number | null)[]) => scores.reduce<number>((b, s, i) => (s !== null && (scores[b] === null || s > scores[b]!) ? i : b), 0) + 1;

/** One score against k. The chosen k has a ring; the score's own favourite, if it has one, is filled in. */
function Curve({
  title,
  values,
  k,
  pick,
  format,
  range,
}: {
  title: string;
  values: (number | null)[];
  k: number;
  pick?: number;
  format: (v: number) => string;
  /** The vertical axis must cover at least this much, so a flat curve looks flat. */
  range?: [number, number];
}) {
  const known = values.filter((v): v is number => v !== null);
  const lo = Math.min(...known, ...(range ?? []));
  const hi = Math.max(...known, ...(range ?? []));
  const x = (i: number) => 12 + (i * 176) / (K_MAX - 1);
  const y = (v: number) => 70 - ((v - lo) / (hi - lo)) * 56;
  const now = values[k - 1];
  const line = values.flatMap((v, i) => (v === null ? [] : [`${x(i).toFixed(1)},${y(v).toFixed(1)}`])).join(" ");
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2 text-[13px]">
        <span className="text-paper">{title}</span>
        <span className="font-mono text-muted">{now === null ? "not defined" : format(now)}</span>
      </div>
      <svg viewBox="0 0 200 92" className="mt-1 block h-auto w-full" role="img" aria-label={`${title} for k from 1 to 10${pick ? `. Highest at k = ${pick}` : ". Falls all the way"}`}>
        <polyline points={line} fill="none" stroke="rgb(var(--blue))" strokeWidth={2} strokeLinejoin="round" />
        {values.map((v, i) => (v === null ? null : <circle key={i} cx={x(i).toFixed(1)} cy={y(v).toFixed(1)} r={i + 1 === pick ? 4.5 : 2.4} fill={i + 1 === pick ? "rgb(var(--lime))" : "rgb(var(--blue))"} />))}
        {now !== null && <circle cx={x(k - 1).toFixed(1)} cy={y(now).toFixed(1)} r={7.5} fill="none" stroke="rgb(var(--paper))" strokeWidth={1.6} />}
        {values.map((_, i) => (
          <text key={i} x={x(i).toFixed(1)} y={88} textAnchor="middle" fontSize={9} fill={i + 1 === k ? "rgb(var(--paper))" : "rgb(var(--muted))"} fontFamily="JetBrains Mono, monospace">
            {i + 1}
          </text>
        ))}
      </svg>
    </div>
  );
}

/** Pick a dataset and a k: the clusters K-means finds, and what each score makes of them. */
export function ElbowExplorer() {
  const id = useId();
  const [name, setName] = useState<Name>("overlapping");
  const [k, setK] = useState(3);
  const d = data[name];
  const labels = d.labels[k - 1];
  const sil = best(d.silhouette);
  const ch = best(d.ch);
  const peak = best(d.gap);
  return (
    <PostFigure
      label="K-means clusters and scores for each number of clusters"
      caption="The ring marks the k you've chosen. The large dot is the k that score likes best. Inertia has no large dot, because it only ever goes down."
    >
      <Choices label="Data" options={options} value={name} onChange={setName} />
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-4 block h-auto w-full" role="img" aria-label={`240 points split into ${k} ${k === 1 ? "cluster" : "clusters"}`}>
        {d.points.map(([x, y], i) => {
          const j = Number(labels[i]);
          // Six colours: clusters 7 to 10 reuse them as hollow dots.
          return <circle key={i} cx={(x * PX).toFixed(1)} cy={(H - y * PX).toFixed(1)} r={j < 6 ? 4 : 3.4} fill={j < 6 ? colour(j) : "none"} stroke={j < 6 ? "none" : colour(j)} strokeWidth={1.6} />;
        })}
        {d.centres[k - 1].map(([x, y], j) => (
          <g key={j}>
            <circle cx={(x * PX).toFixed(1)} cy={(H - y * PX).toFixed(1)} r={11} fill="rgb(var(--ink))" stroke={colour(j)} strokeWidth={3} />
            <text x={(x * PX).toFixed(1)} y={(H - y * PX + 4).toFixed(1)} textAnchor="middle" fontSize={11} fontWeight={600} fill="rgb(var(--paper))" fontFamily="JetBrains Mono, monospace">
              {j + 1}
            </text>
          </g>
        ))}
      </svg>
      <label htmlFor={id} className="mt-3 flex flex-col gap-2 text-[14px] text-body">
        <span className="flex justify-between">
          <span>number of clusters, k</span>
          <span className="font-mono text-paper">{k}</span>
        </span>
        <input id={id} type="range" min={1} max={K_MAX} step={1} value={k} onChange={(e) => setK(Number(e.target.value))} className="w-full" />
      </label>
      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <Curve title="Inertia (the elbow plot)" values={d.inertia} k={k} format={(v) => v.toFixed(0)} />
        <Curve title="Silhouette" values={d.silhouette} k={k} pick={sil} format={(v) => v.toFixed(2)} />
        <Curve title="Calinski–Harabasz" values={d.ch} k={k} pick={ch} format={(v) => v.toFixed(0)} />
        <Curve title="Gap statistic" values={d.gap} k={k} pick={peak} format={(v) => v.toFixed(2).replace("-", "−")} range={[-0.1, 0.6]} />
      </div>
      <p className="mb-0 mt-4 text-[14px] text-body" aria-live="polite">
        Silhouette picks {sil} and Calinski–Harabasz picks {ch}. The gap statistic peaks at {peak}
        {name === "none" ? ", but the curve is flat: there's nothing to find." : d.gapRule === peak ? ", and its usual rule agrees." : `, but its usual rule stops at ${d.gapRule}.`}
      </p>
    </PostFigure>
  );
}
