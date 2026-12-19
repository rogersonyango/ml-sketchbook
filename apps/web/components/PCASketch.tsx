"use client";

import { useMemo, useState } from "react";
import {
  PCA_LISTING,
  direction,
  pca,
  pcaDatasets,
  pcaStarts,
  type PCADatasetName,
  type PCAEvent,
  type PCARun,
  type Vec2,
} from "@ml-sketchbook/core";
import { PCAFigure, ScoreStrip } from "./PCAFigure";
import { CodeListing } from "./CodeListing";
import { usePlayer } from "./usePlayer";
import { fmt } from "@/lib/format";

const DATASETS: { key: PCADatasetName; label: string }[] = [
  { key: "tilted", label: "Tilted" },
  { key: "round", label: "Round" },
  { key: "unscaled", label: "Unscaled" },
];

/** "Break it" presets replay the exact runs from the notebook. */
const PRESETS = [
  {
    key: "outlier",
    label: "One outlier",
    detail: "a stray point, top left",
    explain:
      "One far-away point drags the axis round by about 7°. PCA works with squared distances, so a single outlier counts for a lot. Try dragging it further.",
  },
  {
    key: "round",
    label: "Round cloud",
    detail: "no clear long axis",
    explain:
      "The cloud is nearly as wide as it is tall, so C stretches every direction almost equally and v barely turns. After 60 steps it's still moving, and the answer isn't telling you much anyway.",
  },
  {
    key: "unscaled-raw",
    label: "Unscaled features",
    detail: "x in cm, y in m",
    explain:
      "x and y move together strongly, but y's numbers are about ten times smaller, so the axis just follows x. Now tick Standardise and watch it jump to 45°.",
  },
] as const;

const angleOf = (v: Vec2) => (((Math.atan2(v[1], v[0]) * 180) / Math.PI) % 180 + 180) % 180;

function describe(event: PCAEvent, run: PCARun, standardise: boolean): { note: string; warn: boolean } {
  switch (event.phase) {
    case "start":
      return { note: "the raw points", warn: false };
    case "centre":
      return {
        note: standardise ? "subtract the mean, then divide each feature by its spread" : `mean = (${fmt(run.mean[0])}, ${fmt(run.mean[1])})`,
        warn: false,
      };
    case "covariance": {
      const [[a, b], [, d]] = run.C;
      return { note: `C = [[${fmt(a)}, ${fmt(b)}], [${fmt(b)}, ${fmt(d)}]]`, warn: false };
    }
    case "init":
      return { note: `v₀ points at ${angleOf(event.v!).toFixed(1)}°`, warn: false };
    case "iterate":
      return { note: `step ${event.step}: v now at ${angleOf(event.v!).toFixed(1)}°`, warn: false };
    case "converged":
      return { note: `v stopped turning after ${event.step} steps`, warn: false };
    case "max-iter":
      return { note: `still turning after ${event.step} steps`, warn: true };
    default:
      return { note: `${Math.round(event.explained! * 100)}% of the spread lies along v`, warn: false };
  }
}

const DEFAULT = pcaStarts["tilted"];

export function PCASketch() {
  const [dataset, setDataset] = useState<PCADatasetName>(DEFAULT.dataset);
  const [points, setPoints] = useState<Vec2[]>(pcaDatasets[DEFAULT.dataset]);
  const [startAngle, setStartAngle] = useState(DEFAULT.startAngle);
  const [standardise, setStandardise] = useState(DEFAULT.standardise);
  const [preset, setPreset] = useState<string | null>(null);
  const [nonce, setNonce] = useState(0);

  const start = useMemo(() => direction(startAngle), [startAngle]);
  const run = useMemo(() => pca(points, start, { standardise }), [points, start, standardise]);
  const player = usePlayer(run.events.length, {
    interval: 380,
    runKey: `${dataset}|${startAngle}|${standardise}|${nonce}|${points.length}`,
  });
  const event = run.events[Math.min(player.index, run.events.length - 1)];
  const final = run.events[run.events.length - 1];
  const { note, warn } = describe(event, run, standardise);
  const active = PRESETS.find((p) => p.key === preset);

  function load(next: { dataset: PCADatasetName; startAngle: number; standardise: boolean }, presetKey: string | null) {
    player.replayNext();
    setDataset(next.dataset);
    setPoints(pcaDatasets[next.dataset]);
    setStartAngle(next.startAngle);
    setStandardise(next.standardise);
    setPreset(presetKey);
    setNonce((n) => n + 1);
  }

  return (
    <div className="flex flex-wrap items-start gap-6">
      <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-2.5 rounded-xl border border-rule bg-ink/85 p-3">
        <PCAFigure
          run={run}
          index={Math.min(player.index, run.events.length - 1)}
          standardise={standardise}
          start={start}
          onMovePoint={(i, to) => {
            setPreset(null);
            setPoints((prev) => prev.map((p, j) => (j === i ? to : p)));
            setNonce((n) => n + 1);
          }}
          onMoveStart={(deg) => setStartAngle(Math.round(deg))}
          ariaLabel={`PCA on ${points.length} points${standardise ? ", standardised" : ""}. Current step: ${note}. Points and the starting direction can be dragged.`}
        />
        {event.phase === "project" && (
          <ScoreStrip scores={run.scores} ariaLabel={`The ${points.length} points projected onto v`} />
        )}
        <div className="flex flex-wrap items-center gap-3.5 px-1.5 py-1 font-mono text-xs text-body">
          <button type="button" aria-label="Step back" onClick={() => player.seek(player.index - 1)} className="h-11 w-11 rounded-lg border border-edge text-base text-paper hover:border-lime">‹</button>
          <button type="button" aria-label={player.playing ? "Pause" : "Play"} onClick={player.playing ? player.pause : player.play} className="h-11 w-11 rounded-lg bg-lime text-[15px] text-ink">
            {player.playing ? "❚❚" : "▶"}
          </button>
          <button type="button" aria-label="Step forward" onClick={() => player.seek(player.index + 1)} className="h-11 w-11 rounded-lg border border-edge text-base text-paper hover:border-lime">›</button>
          <label className="sr-only" htmlFor="pca-scrub">Scrub through the run</label>
          <input
            id="pca-scrub"
            type="range"
            min={0}
            max={player.last}
            value={player.index}
            onChange={(e) => player.seek(Number(e.target.value))}
            className="order-last min-w-0 basis-full sm:order-none sm:basis-auto sm:flex-1"
          />
          <span className="ml-auto whitespace-nowrap sm:ml-0">{event.phase === "start" ? "raw data" : `step ${event.step} / ${final.step}`}</span>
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
                onClick={() => load({ dataset: d.key, startAngle, standardise }, null)}
                className={`min-h-[44px] flex-1 rounded-lg border px-2 text-[13px] ${dataset === d.key ? "border-lime text-paper" : "border-edge text-body hover:border-lime"}`}
              >
                {d.label}
              </button>
            ))}
          </fieldset>

          <label className="flex min-h-[44px] cursor-pointer items-center gap-3 text-[14px] text-paper">
            <input
              type="checkbox"
              checked={standardise}
              onChange={(e) => {
                setStandardise(e.target.checked);
                setNonce((n) => n + 1);
              }}
              className="h-4 w-4 accent-lime"
            />
            Standardise features first
          </label>

          <dl className="grid grid-cols-3 gap-2 font-mono text-xs">
            {[
              ["angle", event.v ? `${angleOf(event.v).toFixed(1)}°` : "–"],
              ["along v", event.explained === null ? "–" : `${Math.round(event.explained * 100)}%`],
              ["final", `${Math.round(final.explained! * 100)}%`],
            ].map(([k, val]) => (
              <div key={k} className="rounded-lg bg-well p-2.5">
                <dt className="text-muted">{k}</dt>
                <dd className="m-0 mt-1 text-[14px] text-paper">{val}</dd>
              </div>
            ))}
          </dl>
          <p className="m-0 text-[13px] leading-snug text-muted">Drag any point, or the v₀ ring to change where v starts.</p>

          <div className="flex flex-wrap gap-2">
            <span className="w-full font-mono text-xs text-muted">break it</span>
            {PRESETS.map((p) => (
              <button
                key={p.key}
                type="button"
                aria-pressed={preset === p.key}
                onClick={() => load(pcaStarts[p.key], p.key)}
                className={`flex min-h-[44px] flex-col items-start justify-center rounded-lg border px-3 py-1.5 text-left text-[13px] text-paper ${preset === p.key ? "border-warn" : "border-edge hover:border-lime"}`}
              >
                <span>{p.label}</span>
                <span className="font-mono text-[11px] text-muted">{p.detail}</span>
              </button>
            ))}
            <button
              type="button"
              onClick={() => load(DEFAULT, null)}
              className="min-h-[44px] rounded-lg px-3 text-[13px] text-body underline decoration-edge underline-offset-4 hover:text-lime"
            >
              Reset
            </button>
          </div>
          {active && <p className="m-0 border-l-2 border-warn pl-3 text-[13px] leading-snug text-body">{active.explain}</p>}
        </div>

        <CodeListing lines={PCA_LISTING} active={event.line} note={note} warn={warn} />
      </aside>
    </div>
  );
}
