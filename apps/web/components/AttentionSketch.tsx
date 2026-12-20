"use client";

import { useMemo, useState } from "react";
import {
  ATTENTION_LISTING,
  attention,
  attentionStarts,
  attentionTokens,
  positionVectors,
  type AttentionPhase,
  type AttentionRun,
  type Vec2,
} from "@ml-sketchbook/core";
import { AttentionMatrix, SentenceArcs, VectorPlane } from "./AttentionFigures";
import { CodeListing } from "./CodeListing";
import { usePlayer } from "./usePlayer";

const IDENTITY = attentionTokens.map((_, i) => i);
const SHUFFLES = [[5, 2, 0, 4, 1, 3], [3, 0, 5, 1, 4, 2], [1, 4, 2, 5, 0, 3]];

/** "Break it" presets replay the exact runs from the notebook. */
const PRESETS = [
  {
    key: "default",
    label: "Position-blind",
    detail: "no word order",
    focusWord: 0,
    explain:
      "Both copies of \"the\" get exactly the same row: attention can't tell them apart. Press Shuffle words and every word's output stays the same, just moved. Then tick Add positions and try again.",
  },
  {
    key: "too-sharp",
    label: "Too sharp",
    detail: "scores × 2.7",
    focusWord: 1,
    explain:
      "Big scores push softmax towards picking one word and ignoring the rest, and a model can barely learn from that. In real models, dot products grow with the number of dimensions, which is why scores are divided by √d.",
  },
  {
    key: "keys-alike",
    label: "Keys too alike",
    detail: "vectors bunched up",
    focusWord: 1,
    explain:
      "When every vector points the same way, every score comes out about equal. Each word attends to everything equally, and every output is the same bland average.",
  },
] as const;

const pct = (w: number) => `${Math.round(w * 100)}%`;

function describe(phase: AttentionPhase, run: AttentionRun, tokens: string[], focus: number): string {
  const word = `"${tokens[focus]}"`;
  const best = (row: number[]) => row.indexOf(Math.max(...row));
  switch (phase) {
    case "scores":
      return `${word} scores highest against "${tokens[best(run.rawS[focus])]}"`;
    case "mask":
      return "later words hidden: their scores become −∞";
    case "softmax":
      return `${word} puts ${pct(Math.max(...run.A[focus]))} on "${tokens[best(run.A[focus])]}"`;
    case "output":
      return `${word} becomes a mix of what it attends to`;
    default:
      return "each word starts as a 2D vector";
  }
}

const sameOutputs = (a: Vec2[], b: Vec2[]) => a.every((o, i) => Math.abs(o[0] - b[i][0]) < 1e-9 && Math.abs(o[1] - b[i][1]) < 1e-9);

export function AttentionSketch() {
  const base = attentionStarts["default"];
  const [embeddings, setEmbeddings] = useState<Vec2[]>(base.embeddings);
  const [order, setOrder] = useState<number[]>(IDENTITY);
  const [shuffleNo, setShuffleNo] = useState(0);
  const [degrees, setDegrees] = useState(base.degrees);
  const [scale, setScale] = useState(base.scale);
  const [positions, setPositions] = useState(base.positions);
  const [causal, setCausal] = useState(base.causal);
  const [focus, setFocus] = useState(1);
  const [preset, setPreset] = useState<string | null>(null);
  const [nonce, setNonce] = useState(0);

  const tokens = order.map((i) => attentionTokens[i]);
  const run = useMemo(
    () => attention(order.map((i) => embeddings[i]), { degrees, scale, causal, positions }),
    [embeddings, order, degrees, scale, causal, positions],
  );
  const player = usePlayer(run.events.length, {
    interval: 1000,
    runKey: `${degrees}|${scale}|${causal}|${positions}|${order.join()}|${nonce}`,
  });
  const event = run.events[Math.min(player.index, run.events.length - 1)];
  const active = PRESETS.find((p) => p.key === preset);

  // Each word's output in the original order vs now: the live proof that attention ignores order.
  const shuffled = order.some((v, i) => v !== i);
  const reference = useMemo(
    () => attention(embeddings, { degrees, scale, causal, positions }),
    [embeddings, degrees, scale, causal, positions],
  );
  const unchanged = sameOutputs(run.O, order.map((i) => reference.O[i]));
  const theRows = tokens.map((t, i) => (t === "the" ? i : -1)).filter((i) => i >= 0);
  const theSame = theRows.length === 2 && run.A[theRows[0]].every((w, j) => Math.abs(w - run.A[theRows[1]][j]) < 1e-9);

  function load(key: (typeof PRESETS)[number]["key"]) {
    const p = attentionStarts[key];
    const meta = PRESETS.find((x) => x.key === key)!;
    player.replayNext();
    setEmbeddings(p.embeddings);
    setOrder(IDENTITY);
    setDegrees(p.degrees);
    setScale(p.scale);
    setPositions(p.positions);
    setCausal(p.causal);
    setFocus(meta.focusWord);
    setPreset(key);
    setNonce((n) => n + 1);
  }

  function shuffle(next: number[]) {
    const word = order[focus];
    setOrder(next);
    setFocus(next.indexOf(word));
  }

  return (
    <div className="flex flex-wrap items-start gap-6">
      <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-3 rounded-xl border border-rule bg-ink/85 p-3">
        <SentenceArcs tokens={tokens} run={run} phase={event.phase} focus={focus} onFocus={setFocus} />
        <div className="border-t border-rule pt-2">
          <VectorPlane
            tokens={tokens}
            run={run}
            phase={event.phase}
            focus={focus}
            onMove={(j, to) => {
              const p = positions ? positionVectors(tokens.length)[j] : ([0, 0] as Vec2);
              const orig = order[j];
              setPreset(null);
              setEmbeddings((prev) => prev.map((e, i) => (i === orig ? ([to[0] - p[0], to[1] - p[1]] as Vec2) : e)));
              setNonce((n) => n + 1);
            }}
          />
        </div>
        <div className="flex flex-wrap items-center gap-3.5 px-1.5 py-1 font-mono text-xs text-body">
          <button type="button" aria-label="Step back" onClick={() => player.seek(player.index - 1)} className="h-11 w-11 rounded-lg border border-edge text-base text-paper hover:border-lime">‹</button>
          <button type="button" aria-label={player.playing ? "Pause" : "Play"} onClick={player.playing ? player.pause : player.play} className="h-11 w-11 rounded-lg bg-lime text-[15px] text-ink">
            {player.playing ? "❚❚" : "▶"}
          </button>
          <button type="button" aria-label="Step forward" onClick={() => player.seek(player.index + 1)} className="h-11 w-11 rounded-lg border border-edge text-base text-paper hover:border-lime">›</button>
          <label className="sr-only" htmlFor="att-scrub">Step through the computation</label>
          <input
            id="att-scrub"
            type="range"
            min={0}
            max={player.last}
            value={player.index}
            onChange={(e) => player.seek(Number(e.target.value))}
            className="order-last min-w-0 basis-full sm:order-none sm:basis-auto sm:flex-1"
          />
          <span className="ml-auto whitespace-nowrap sm:ml-0">{event.phase === "start" ? "inputs" : event.phase}</span>
        </div>
      </div>

      <aside className="flex min-w-0 flex-[1_1_340px] flex-col gap-4">
        <div className="flex flex-col gap-3.5 rounded-xl border border-rule bg-ink p-[18px]">
          <label htmlFor="wq-angle" className="flex justify-between font-mono text-[13px] text-body">
            <span>W_q rotation</span>
            <span className="text-lime">{degrees}°</span>
          </label>
          <input id="wq-angle" type="range" min={-180} max={180} step={5} value={degrees} onChange={(e) => { setPreset(null); setDegrees(Number(e.target.value)); }} className="w-full" />
          <label htmlFor="wq-scale" className="flex justify-between font-mono text-[13px] text-body">
            <span>W_q stretch</span>
            <span className="text-lime">× {scale.toFixed(1)}</span>
          </label>
          <input id="wq-scale" type="range" min={0.5} max={4} step={0.1} value={scale} onChange={(e) => { setPreset(null); setScale(Number(e.target.value)); }} className="w-full" />

          <div className="flex flex-wrap gap-x-5">
            <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 text-[14px] text-paper">
              <input type="checkbox" checked={positions} onChange={(e) => setPositions(e.target.checked)} className="h-4 w-4 accent-lime" />
              Add positions
            </label>
            <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 text-[14px] text-paper">
              <input type="checkbox" checked={causal} onChange={(e) => setCausal(e.target.checked)} className="h-4 w-4 accent-lime" />
              Causal mask
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                shuffle(SHUFFLES[shuffleNo % SHUFFLES.length]);
                setShuffleNo((n) => n + 1);
              }}
              className="min-h-[44px] rounded-lg border border-edge px-3 text-[13px] text-paper hover:border-lime"
            >
              Shuffle words
            </button>
            {shuffled && (
              <button type="button" onClick={() => shuffle(IDENTITY)} className="min-h-[44px] rounded-lg px-2 text-[13px] text-body underline decoration-edge underline-offset-4 hover:text-lime">
                Restore order
              </button>
            )}
          </div>
          <ul className="m-0 flex list-none flex-col gap-1 p-0 font-mono text-[12px]">
            {theRows.length === 2 && (
              <li className={theSame ? "text-warn" : "text-lime"}>
                {theSame ? "✗ both \"the\" rows identical" : "✓ the two \"the\"s differ"}
              </li>
            )}
            {shuffled && (
              <li className={unchanged ? "text-warn" : "text-lime"}>
                {unchanged ? "✗ shuffling changed no word's output" : "✓ word order now changes the outputs"}
              </li>
            )}
          </ul>

          <div className="flex flex-wrap gap-2">
            <span className="w-full font-mono text-xs text-muted">break it</span>
            {PRESETS.map((p) => (
              <button
                key={p.key}
                type="button"
                aria-pressed={preset === p.key}
                onClick={() => load(p.key)}
                className={`flex min-h-[44px] flex-col items-start justify-center rounded-lg border px-3 py-1.5 text-left text-[13px] text-paper ${preset === p.key ? "border-warn" : "border-edge hover:border-lime"}`}
              >
                <span>{p.label}</span>
                <span className="font-mono text-[11px] text-muted">{p.detail}</span>
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                load("default");
                setPreset(null);
                setFocus(1);
              }}
              className="min-h-[44px] rounded-lg px-3 text-[13px] text-body underline decoration-edge underline-offset-4 hover:text-lime"
            >
              Reset
            </button>
          </div>
          {active && <p className="m-0 border-l-2 border-warn pl-3 text-[13px] leading-snug text-body">{active.explain}</p>}
        </div>

        <div className="rounded-xl border border-rule bg-ink p-3">
          <AttentionMatrix tokens={tokens} run={run} phase={event.phase} focus={focus} onFocus={setFocus} />
        </div>

        <CodeListing lines={ATTENTION_LISTING} active={event.line} note={describe(event.phase, run, tokens, focus)} />
      </aside>
    </div>
  );
}
