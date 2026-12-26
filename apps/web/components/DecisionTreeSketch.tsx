"use client";

import { useMemo, useState } from "react";
import {
  TREE_LISTING,
  accuracy,
  frontier,
  gini,
  growTree,
  treeDatasets,
  treeStarts,
  type Labelled,
  type TreeDatasetName,
  type TreeEvent,
  type Vec2,
} from "@ml-sketchbook/core";
import { CLASS_COLOURS, TreeDiagram, TreePlot } from "./TreeFigures";
import { CodeListing } from "./CodeListing";
import { usePlayer } from "./usePlayer";

const NO_LIMIT = 30;
const SLIDER_MAX = 9; // the last notch means "no limit"
const FEATURE = ["x", "y"] as const;

const DATASETS: { key: TreeDatasetName; label: string }[] = [
  { key: "regions", label: "Regions" },
  { key: "diagonal", label: "Diagonal" },
];

/** "Break it" presets replay the exact runs from the notebook. */
const PRESETS = [
  {
    key: "too-shallow",
    label: "Too shallow",
    detail: "depth 1",
    explain: "One question can't describe this data. The tree underfits: it's wrong a lot on both the training and the test points.",
  },
  {
    key: "no-limit",
    label: "No depth limit",
    detail: "grow until pure",
    explain:
      "It keeps going until every leaf is pure, boxing in each noisy point. Training accuracy hits 100% while test accuracy falls from 92% to 86%. That's overfitting. Tick Show test points to see what it got wrong.",
  },
  {
    key: "diagonal",
    label: "Diagonal boundary",
    detail: "a sloping split",
    explain: "Every cut is straight across or straight up, so a sloping boundary turns into a staircase. More depth only means smaller steps.",
  },
] as const;

const pct = (x: number) => `${Math.round(x * 100)}%`;

function describe(event: TreeEvent): string {
  const n = event.nodeId === null ? null : event.nodes[event.nodeId];
  if (event.phase === "start") return `one node holds all ${event.nodes[0].indices.length} points`;
  if (event.phase === "done") return `${frontier(event.nodes).length} leaves; the tree is grown`;
  if (!n) return "";
  const size = n.counts[0] + n.counts[1];
  if (event.phase === "split") {
    const s = n.split!;
    return `ask "${FEATURE[s.feature]} < ${s.threshold.toFixed(2)}?" Gini ${gini(n.counts[0], n.counts[1], size).toFixed(2)} → ${s.score.toFixed(2)}`;
  }
  if (n.reason === "pure") return `pure: all ${size} points are class ${n.prediction}`;
  if (n.reason === "max-depth") return `depth limit: predict class ${n.prediction} (${n.counts[0]} vs ${n.counts[1]})`;
  return `no question helps: predict class ${n.prediction}`;
}

export function DecisionTreeSketch() {
  const start = treeStarts["regions-depth-3"];
  const [dataset, setDataset] = useState<TreeDatasetName>(start.dataset);
  const [train, setTrain] = useState<Labelled>(treeDatasets[start.dataset].train);
  const [maxDepth, setMaxDepth] = useState(start.maxDepth);
  const [addClass, setAddClass] = useState<0 | 1>(1);
  const [showTest, setShowTest] = useState(false);
  const [preset, setPreset] = useState<string | null>(null);
  const [highlight, setHighlight] = useState<number | null>(null);
  const [nonce, setNonce] = useState(0);

  const test = treeDatasets[dataset].test;
  const run = useMemo(() => growTree(train, maxDepth), [train, maxDepth]);
  const player = usePlayer(run.events.length, { interval: 450, runKey: `${dataset}|${maxDepth}|${nonce}` });
  const event = run.events[Math.min(player.index, run.events.length - 1)];
  const nodes = event.nodes;
  const active = PRESETS.find((p) => p.key === preset);
  const slider = maxDepth >= NO_LIMIT ? SLIDER_MAX : maxDepth;

  function load(next: { dataset: TreeDatasetName; maxDepth: number }, presetKey: string | null) {
    player.replayNext();
    setDataset(next.dataset);
    setTrain(treeDatasets[next.dataset].train);
    setMaxDepth(next.maxDepth);
    setPreset(presetKey);
    setHighlight(null);
    setNonce((n) => n + 1);
  }

  function edit(next: Labelled) {
    setPreset(null);
    setHighlight(null);
    setTrain(next);
    setNonce((n) => n + 1);
  }

  return (
    <div className="flex flex-wrap items-start gap-6">
      <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-2.5 rounded-xl border border-rule bg-ink/85 p-3">
        <TreePlot
          nodes={nodes}
          current={event.nodeId}
          highlight={highlight}
          train={train}
          test={showTest ? test : null}
          onAdd={(p: Vec2) => edit({ X: [...train.X, p], y: [...train.y, addClass] })}
          onRemove={(i) => edit({ X: train.X.filter((_, j) => j !== i), y: train.y.filter((_, j) => j !== i) })}
          ariaLabel={`Decision tree regions on ${train.X.length} training points. ${describe(event)}.`}
        />
        <div className="flex flex-wrap items-center gap-3.5 px-1.5 py-1 font-mono text-xs text-body">
          <button type="button" aria-label="Step back" onClick={() => player.seek(player.index - 1)} className="h-11 w-11 rounded-lg border border-edge text-base text-paper hover:border-lime">‹</button>
          <button type="button" aria-label={player.playing ? "Pause" : "Play"} onClick={player.playing ? player.pause : player.play} className="h-11 w-11 rounded-lg bg-lime text-[15px] text-ink">
            {player.playing ? "❚❚" : "▶"}
          </button>
          <button type="button" aria-label="Step forward" onClick={() => player.seek(player.index + 1)} className="h-11 w-11 rounded-lg border border-edge text-base text-paper hover:border-lime">›</button>
          <label className="sr-only" htmlFor="tree-scrub">Scrub through the growth</label>
          <input
            id="tree-scrub"
            type="range"
            min={0}
            max={player.last}
            value={player.index}
            onChange={(e) => player.seek(Number(e.target.value))}
            className="order-last min-w-0 basis-full sm:order-none sm:basis-auto sm:flex-1"
          />
          <span className="ml-auto whitespace-nowrap sm:ml-0">node {Math.min(player.index, run.nodes.length)} / {run.nodes.length}</span>
        </div>
        <div className="border-t border-rule px-1.5 pt-3">
          <div className="mb-1 flex justify-between font-mono text-[11px] text-muted">
            <span>the tree · left is yes, right is no</span>
            <span>counts: class 0 · class 1</span>
          </div>
          <div className="flex justify-center overflow-x-auto">
            <TreeDiagram nodes={nodes} current={event.nodeId} highlight={highlight} onHighlight={setHighlight} />
          </div>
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
                onClick={() => dataset !== d.key && load({ dataset: d.key, maxDepth }, null)}
                className={`min-h-[44px] flex-1 rounded-lg border px-3 text-[13px] ${dataset === d.key ? "border-lime text-paper" : "border-edge text-body hover:border-lime"}`}
              >
                {d.label}
              </button>
            ))}
          </fieldset>

          <label htmlFor="depth" className="flex justify-between font-mono text-[13px] text-body">
            <span>max depth</span>
            <span className="text-lime">{maxDepth >= NO_LIMIT ? "no limit" : maxDepth}</span>
          </label>
          <input
            id="depth"
            type="range"
            min={1}
            max={SLIDER_MAX}
            value={slider}
            onChange={(e) => {
              const v = Number(e.target.value);
              setPreset(null);
              setMaxDepth(v === SLIDER_MAX ? NO_LIMIT : v);
            }}
            className="w-full"
          />

          <dl className="grid grid-cols-3 gap-2 font-mono text-xs">
            {[
              ["leaves", String(frontier(nodes).length)],
              ["train", pct(accuracy(nodes, train))],
              ["test", pct(accuracy(nodes, test))],
            ].map(([k, v]) => (
              <div key={k} className="rounded-lg bg-well p-2.5">
                <dt className="text-muted">{k}</dt>
                <dd className="m-0 mt-1 text-[14px] text-paper">{v}</dd>
              </div>
            ))}
          </dl>

          <div className="flex flex-wrap items-center gap-2 text-[13px] text-body">
            <span>Click the plot to add</span>
            {([0, 1] as const).map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={addClass === c}
                onClick={() => setAddClass(c)}
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-2.5 ${addClass === c ? "border-paper text-paper" : "border-edge"}`}
              >
                <span className={`inline-block h-2.5 w-2.5 ${c === 0 ? "rounded-full" : ""}`} style={{ background: CLASS_COLOURS[c] }} />
                class {c}
              </button>
            ))}
            <span className="w-full text-muted">Click a point to remove it.</span>
          </div>

          <label className="flex min-h-[44px] cursor-pointer items-center gap-3 text-[14px] text-paper">
            <input type="checkbox" checked={showTest} onChange={(e) => setShowTest(e.target.checked)} className="h-4 w-4 accent-lime" />
            Show test points (hollow)
          </label>

          <div className="flex flex-wrap gap-2">
            <span className="w-full font-mono text-xs text-muted">break it</span>
            {PRESETS.map((p) => (
              <button
                key={p.key}
                type="button"
                aria-pressed={preset === p.key}
                onClick={() => load(treeStarts[p.key], p.key)}
                className={`flex min-h-[44px] flex-col items-start justify-center rounded-lg border px-3 py-1.5 text-left text-[13px] text-paper ${preset === p.key ? "border-warn" : "border-edge hover:border-lime"}`}
              >
                <span>{p.label}</span>
                <span className="font-mono text-[11px] text-muted">{p.detail}</span>
              </button>
            ))}
            <button
              type="button"
              onClick={() => load(treeStarts["regions-depth-3"], null)}
              className="min-h-[44px] rounded-lg px-3 text-[13px] text-body underline decoration-edge underline-offset-4 hover:text-lime"
            >
              Reset
            </button>
          </div>
          {active && <p className="m-0 border-l-2 border-warn pl-3 text-[13px] leading-snug text-body">{active.explain}</p>}
        </div>

        <CodeListing lines={TREE_LISTING} active={event.line} note={describe(event)} idle={event.phase === "done" ? "done" : "start"} />
      </aside>
    </div>
  );
}
