"use client";

import { useMemo, useState } from "react";
import {
  KMEANS_LISTING,
  datasets,
  kmeansEvents,
  kmeansStarts,
  randomInit,
  type DatasetName,
  type KMeansEvent,
  type Vec2,
} from "@ml-sketchbook/core";
import { CLUSTER_COLOURS, KMeansFigure } from "./KMeansFigure";
import { CodeListing } from "./CodeListing";
import { usePlayer } from "./usePlayer";
import { fmt } from "@/lib/format";

const DATASETS: { key: DatasetName; label: string }[] = [
  { key: "threeBlobs", label: "Three blobs" },
  { key: "stretched", label: "Stretched" },
];

/** "Break it" presets replay the exact runs from the notebook. */
const PRESETS = [
  {
    key: "bad-start",
    label: "Bad start",
    detail: "all three up top",
    explain:
      "It still converges, just to the wrong answer: two centres split the left blob and one gets both on the right. Each step only looks at the nearest centre, so it can't climb out. About 1 in 5 random starts ends up somewhere like this.",
  },
  {
    key: "too-many",
    label: "Too many clusters",
    detail: "k = 5",
    explain: "Ask for five clusters and you get five, whether the data has them or not. Inertia drops, but the answer isn't more true.",
  },
  {
    key: "stretched",
    label: "Stretched clusters",
    detail: "long, flat data",
    explain:
      "K-means assumes round clusters. Cutting left from right really does have lower inertia here than cutting top from bottom, so that's what it does.",
  },
] as const;

function describe(event: KMeansEvent): string {
  switch (event.phase) {
    case "assign":
      return event.pass === 1 ? "every point joins its nearest centre" : `${event.changed} point${event.changed === 1 ? "" : "s"} switched cluster`;
    case "update":
      return "each centre moves to the mean of its points";
    case "converged":
      return `nothing moved, so stop. Done after ${event.pass} passes`;
    case "max-iter":
      return "hit the pass limit";
    default:
      return "centres placed; no points assigned yet";
  }
}

export function KMeansSketch() {
  const good = kmeansStarts["good-start"];
  const [dataset, setDataset] = useState<DatasetName>(good.dataset);
  const [init, setInit] = useState<Vec2[]>(good.init);
  const [seed, setSeed] = useState(1);
  const [preset, setPreset] = useState<string | null>(null);
  const [nonce, setNonce] = useState(0);

  const points = datasets[dataset];
  const k = init.length;
  const events = useMemo(() => kmeansEvents(points, init), [points, init]);
  const player = usePlayer(events.length, { interval: 650, runKey: `${dataset}|${JSON.stringify(init)}|${nonce}` });
  const event = events[player.index];
  const final = events[events.length - 1];
  const active = PRESETS.find((p) => p.key === preset);

  function replay(next: { dataset: DatasetName; init: Vec2[] }, presetKey: string | null) {
    player.replayNext();
    setDataset(next.dataset);
    setInit(next.init);
    setPreset(presetKey);
    setNonce((n) => n + 1);
  }

  function randomStart(nextDataset: DatasetName, nextK: number, nextSeed: number) {
    setSeed(nextSeed);
    replay({ dataset: nextDataset, init: randomInit(datasets[nextDataset], nextK, nextSeed) }, null);
  }

  return (
    <div className="flex flex-wrap items-start gap-6">
      <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-2.5 rounded-xl border border-rule bg-ink/85 p-3">
        <KMeansFigure
          points={points}
          events={events}
          index={player.index}
          init={init}
          onMoveStart={(j, to) => {
            setPreset(null);
            setInit((prev) => prev.map((c, i) => (i === j ? to : c)));
          }}
          ariaLabel={`K-means with k = ${k} on ${points.length} points, pass ${event.pass}. The starting centres can be dragged.`}
        />
        <div className="flex flex-wrap items-center gap-3.5 px-1.5 py-1 font-mono text-xs text-body">
          <button type="button" aria-label="Step back" onClick={() => player.seek(player.index - 1)} className="h-11 w-11 rounded-lg border border-edge text-base text-paper hover:border-lime">‹</button>
          <button type="button" aria-label={player.playing ? "Pause" : "Play"} onClick={player.playing ? player.pause : player.play} className="h-11 w-11 rounded-lg bg-lime text-[15px] text-ink">
            {player.playing ? "❚❚" : "▶"}
          </button>
          <button type="button" aria-label="Step forward" onClick={() => player.seek(player.index + 1)} className="h-11 w-11 rounded-lg border border-edge text-base text-paper hover:border-lime">›</button>
          <label className="sr-only" htmlFor="km-scrub">Scrub through the run</label>
          <input
            id="km-scrub"
            type="range"
            min={0}
            max={player.last}
            value={player.index}
            onChange={(e) => player.seek(Number(e.target.value))}
            className="order-last min-w-0 basis-full sm:order-none sm:basis-auto sm:flex-1"
          />
          <span className="ml-auto whitespace-nowrap sm:ml-0">pass {event.pass} / {final.pass}</span>
        </div>
      </div>

      <aside className="flex min-w-0 flex-[1_1_340px] flex-col gap-4">
        <div className="flex flex-col gap-3.5 rounded-xl border border-rule bg-ink p-[18px]">
          <fieldset className="m-0 flex gap-2 border-0 p-0">
            <legend className="mb-2 font-mono text-[13px] text-body">data</legend>
            {DATASETS.map((d) => (
              <button
                key={d.key}
                type="button"
                aria-pressed={dataset === d.key}
                onClick={() => dataset !== d.key && randomStart(d.key, k, seed)}
                className={`min-h-[44px] flex-1 rounded-lg border px-3 text-[13px] ${dataset === d.key ? "border-lime text-paper" : "border-edge text-body hover:border-lime"}`}
              >
                {d.label}
              </button>
            ))}
          </fieldset>

          <label htmlFor="k" className="flex justify-between font-mono text-[13px] text-body">
            <span>clusters k</span>
            <span className="text-lime">{k}</span>
          </label>
          <input id="k" type="range" min={2} max={6} step={1} value={k} onChange={(e) => randomStart(dataset, Number(e.target.value), seed)} className="w-full" />

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => randomStart(dataset, k, seed + 1)}
              className="min-h-[44px] rounded-lg border border-edge px-3 text-[13px] text-paper hover:border-lime"
            >
              New random start
            </button>
            <span className="text-[13px] text-muted">or drag the rings</span>
          </div>

          <dl className="grid grid-cols-3 gap-2 font-mono text-xs">
            {[
              ["pass", String(event.pass)],
              ["inertia", event.inertia === null ? "–" : fmt(event.inertia)],
              ["final", fmt(final.inertia ?? 0)],
            ].map(([key, v]) => (
              <div key={key} className="rounded-lg bg-well p-2.5">
                <dt className="text-muted">{key}</dt>
                <dd className="m-0 mt-1 text-[14px] text-paper">{v}</dd>
              </div>
            ))}
          </dl>

          <div className="flex flex-wrap gap-1.5" aria-label="Cluster colours">
            {init.map((_, j) => (
              <span key={j} className="inline-flex items-center gap-1.5 font-mono text-[11px] text-body">
                <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: CLUSTER_COLOURS[j] }} />
                {j + 1}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            <span className="w-full font-mono text-xs text-muted">break it</span>
            {PRESETS.map((p) => (
              <button
                key={p.key}
                type="button"
                aria-pressed={preset === p.key}
                onClick={() => replay(kmeansStarts[p.key], p.key)}
                className={`flex min-h-[44px] flex-col items-start justify-center rounded-lg border px-3 py-1.5 text-left text-[13px] text-paper ${preset === p.key ? "border-warn" : "border-edge hover:border-lime"}`}
              >
                <span>{p.label}</span>
                <span className="font-mono text-[11px] text-muted">{p.detail}</span>
              </button>
            ))}
            <button
              type="button"
              onClick={() => replay(kmeansStarts["good-start"], null)}
              className="min-h-[44px] rounded-lg px-3 text-[13px] text-body underline decoration-edge underline-offset-4 hover:text-lime"
            >
              Reset
            </button>
          </div>
          {active && <p className="m-0 border-l-2 border-warn pl-3 text-[13px] leading-snug text-body">{active.explain}</p>}
        </div>

        <CodeListing lines={KMEANS_LISTING} active={event.line} note={describe(event)} />
      </aside>
    </div>
  );
}
