"use client";

import { useState } from "react";
import data from "@/content/insights/data/feature-scaling.json";
import { Choices, PostFigure } from "./figure";

type Model = keyof typeof data.models;

const W = 324;
const H = 216;
const [x0, x1, y0, y1] = data.box;
const [cols, rows] = data.grid;
const COLOURS = ["rgb(var(--cat1))", "rgb(var(--cat2))", "rgb(var(--cat3))"];

const options: { value: Model; label: string }[] = [
  { value: "k-nearest neighbours", label: "k-nearest neighbours" },
  { value: "SVM", label: "SVM" },
  { value: "logistic regression", label: "Logistic regression" },
  { value: "decision tree", label: "Decision tree" },
  { value: "random forest", label: "Random forest" },
  { value: "naive Bayes", label: "Naive Bayes" },
];

/** The grid of predictions as one rectangle per run of equal cells in a row. */
function runs(cells: string) {
  const out: { x: number; y: number; n: number; c: number }[] = [];
  for (let r = 0; r < rows; r++) {
    let start = 0;
    for (let c = 1; c <= cols; c++) {
      if (c === cols || cells[r * cols + c] !== cells[r * cols + start]) {
        out.push({ x: start, y: r, n: c - start, c: Number(cells[r * cols + start]) });
        start = c;
      }
    }
  }
  return out;
}

function Plane({ title, cells, accuracy }: { title: string; cells: string; accuracy: number }) {
  const cw = W / cols;
  const ch = H / rows;
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-3 text-[14px]">
        <span className="font-semibold text-paper">{title}</span>
        <span className="font-mono text-[13px] text-muted">{Math.round(accuracy * 100)}% correct</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full rounded-md border border-rule" role="img" aria-label={`${title}: ${Math.round(accuracy * 100)}% of wines classified correctly`}>
        {runs(cells).map((r) => (
          <rect key={`${r.x},${r.y}`} x={r.x * cw} y={r.y * ch} width={r.n * cw} height={ch} fill={COLOURS[r.c]} fillOpacity={0.2} shapeRendering="crispEdges" />
        ))}
        {data.points.map(([x, y, c], i) => (
          <circle
            key={i}
            cx={(((x - x0) / (x1 - x0)) * W).toFixed(1)}
            cy={((1 - (y - y0) / (y1 - y0)) * H).toFixed(1)}
            r={2.6}
            fill={COLOURS[c]}
            stroke="rgb(var(--figbg))"
            strokeWidth={0.7}
          />
        ))}
      </svg>
      <p className="m-0 mt-1.5 text-[12px] text-muted">across: flavanoids, 0 to 5.4 · up: proline, 200 to 1,750</p>
    </div>
  );
}

/** The regions a model assigns to each grower, fitted on raw and on scaled measurements. */
export function ScalingExplorer() {
  const [model, setModel] = useState<Model>("k-nearest neighbours");
  const m = data.models[model];
  const changed = [...m.raw].filter((c, i) => c !== m.scaled[i]).length / m.raw.length;
  return (
    <PostFigure
      label="Decision regions with and without feature scaling"
      caption="Each dot is a wine, coloured by its grower. The shading is what the model would predict at that spot. Both plots show the original units, so any difference comes from the scaling."
    >
      <Choices label="Algorithm" options={options} value={model} onChange={setModel} />
      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <Plane title="Raw" cells={m.raw} accuracy={m.accRaw} />
        <Plane title="Scaled" cells={m.scaled} accuracy={m.accScaled} />
      </div>
      <p className="mb-0 mt-4 text-[14px] text-body" aria-live="polite">
        {changed === 0 ? "Scaling changes nothing: every prediction is the same." : `Scaling changes the prediction for ${Math.round(changed * 100)}% of the plane.`}
      </p>
    </PostFigure>
  );
}
