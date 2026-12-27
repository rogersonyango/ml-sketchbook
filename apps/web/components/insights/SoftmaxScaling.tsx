"use client";

import { useId, useMemo, useState } from "react";
import { seededRandom, softmaxRow } from "@ml-sketchbook/core";
import { PostFigure } from "./figure";

const KEYS = 8;
const MAX_POWER = 10; // up to 2^10 = 1,024 dimensions
const START_POWER = 6;

/** Normal random numbers from uniform ones (Box–Muller). */
function normals(seed: number) {
  const rand = seededRandom(seed);
  return () => Math.sqrt(-2 * Math.log(1 - rand())) * Math.cos(2 * Math.PI * rand());
}

/** Dot products of one random query with 8 random keys, using their first 1, 2, 4 … 1,024 numbers. */
function scoresByPower(seed: number): number[][] {
  const next = normals(seed);
  const d = 2 ** MAX_POWER;
  const q = Array.from({ length: d }, next);
  const out: number[][] = Array.from({ length: MAX_POWER + 1 }, () => []);
  for (let k = 0; k < KEYS; k++) {
    let sum = 0;
    let power = 0;
    for (let i = 0; i < d; i++) {
      sum += q[i] * next();
      if (i + 1 === 2 ** power) out[power++].push(sum);
    }
  }
  return out;
}

function Bars({ title, scores }: { title: string; scores: number[] }) {
  const weights = softmaxRow(scores);
  const top = Math.max(...weights);
  const lo = Math.min(...scores);
  const hi = Math.max(...scores);
  const digits = hi - lo < 1 ? 2 : 1;
  return (
    <div>
      <p className="m-0 text-[14px] font-semibold text-paper">{title}</p>
      <svg
        viewBox="0 0 200 112"
        className="mt-3 block h-auto w-full"
        role="img"
        aria-label={`${title}: the weights are ${weights.map((w) => `${Math.round(w * 100)}%`).join(", ")}`}
      >
        <line x1="0" x2="200" y1="98" y2="98" stroke="rgb(var(--rule))" />
        {weights.map((w, i) => {
          const h = Math.max(1, w * 94);
          return (
            <g key={i}>
              <rect x={i * 25 + 3} y={4} width={19} height={94} rx={3} fill="rgb(var(--well))" />
              <rect
                x={i * 25 + 3}
                y={(98 - h).toFixed(1)}
                width={19}
                height={h.toFixed(1)}
                rx={Math.min(3, h / 2).toFixed(1)}
                fill={w === top ? "rgb(var(--lime))" : "rgb(var(--blue))"}
              />
              <text x={i * 25 + 12.5} y={110} textAnchor="middle" fontSize={9} fill="rgb(var(--muted))" fontFamily="JetBrains Mono, monospace">
                {i + 1}
              </text>
            </g>
          );
        })}
      </svg>
      <dl className="m-0 mt-2 grid grid-cols-[1fr_auto] gap-y-0.5 text-[13px] text-muted">
        <dt>top weight</dt>
        <dd className="m-0 font-mono text-paper">{Math.round(top * 100)}%</dd>
        <dt>scores</dt>
        <dd className="m-0 font-mono">
          {lo.toFixed(digits).replace("-", "−")} to {hi.toFixed(digits).replace("-", "−")}
        </dd>
      </dl>
    </div>
  );
}

/** One query, eight keys, and a slider for the number of dimensions: softmax with and without scaling. */
export function SoftmaxScaling() {
  const id = useId();
  const [power, setPower] = useState(START_POWER);
  const [seed, setSeed] = useState(5);
  const all = useMemo(() => scoresByPower(seed), [seed]);
  const raw = all[power];
  const d = 2 ** power;

  return (
    <PostFigure
      label="Softmax weights with and without scaling"
      caption="One random query looks at eight random keys. Each bar is the attention weight one key gets, and the largest is highlighted. All three panels use the same vectors."
    >
      <div className="mb-5 flex flex-wrap items-end gap-x-5 gap-y-3">
        <label htmlFor={id} className="flex min-w-[220px] flex-1 flex-col gap-2 text-[14px] text-body">
          <span className="flex justify-between">
            <span>dimensions, dₖ</span>
            <span className="font-mono text-paper">{d.toLocaleString("en-GB")}</span>
          </span>
          <input
            id={id}
            type="range"
            min={0}
            max={MAX_POWER}
            step={1}
            value={power}
            aria-valuetext={`${d} dimensions`}
            onChange={(e) => setPower(Number(e.target.value))}
            className="w-full"
          />
        </label>
        <button
          type="button"
          onClick={() => setSeed((s) => s + 1)}
          className="min-h-[40px] rounded-lg border border-edge px-3.5 text-[14px] text-paper hover:border-lime"
        >
          New random vectors
        </button>
      </div>
      <div className="grid gap-6 sm:grid-cols-3">
        <Bars title="No scaling" scores={raw} />
        <Bars title="Divided by √dₖ" scores={raw.map((s) => s / Math.sqrt(d))} />
        <Bars title="Divided by dₖ" scores={raw.map((s) => s / d)} />
      </div>
    </PostFigure>
  );
}
