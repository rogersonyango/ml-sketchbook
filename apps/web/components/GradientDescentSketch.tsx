"use client";

import { useMemo, useState } from "react";
import {
  DESCEND_LISTING,
  descentEvents,
  narrowValley,
  narrowerValley,
  norm,
  type DescentEvent,
  type Vec2,
} from "@ml-sketchbook/core";
import { DescentFigure } from "./DescentFigure";
import { CodeListing } from "./CodeListing";
import { usePlayer } from "./usePlayer";
import { fmt, fmtVec } from "@/lib/format";

const STEPS = 40;
const DEFAULT_START: Vec2 = [-2.5, 0.9];
const OBJECTIVES = { narrow: narrowValley, narrower: narrowerValley } as const;
type ObjectiveKey = keyof typeof OBJECTIVES;

/** η above 1 / (largest curvature coefficient) makes each zig-zag bigger than the last. */
const LIMITS: Record<ObjectiveKey, { value: number; text: string }> = {
  narrow: { value: 1 / 8, text: "1/8 = 0.125" },
  narrower: { value: 1 / 20, text: "1/20 = 0.05" },
};

const PRESETS: { label: string; detail: string; objective: ObjectiveKey; eta: number; warn?: boolean }[] = [
  { label: "Step too big", detail: "η 0.14 · diverges", objective: "narrow", eta: 0.14, warn: true },
  { label: "Step too small", detail: "η 0.01 · crawls", objective: "narrow", eta: 0.01 },
  { label: "Narrower valley", detail: "x² + 20y²", objective: "narrower", eta: 0.04 },
];


function describe(event: DescentEvent): string {
  switch (event.phase) {
    case "grad":
      return `g = ${fmtVec(event.g ?? [0, 0])}`;
    case "update":
      return `θ = ${fmtVec(event.theta)}`;
    case "diverged":
      return "θ ran off to infinity";
    default:
      return "θ₀ is where we start";
  }
}

export function GradientDescentSketch() {
  const [objectiveKey, setObjectiveKey] = useState<ObjectiveKey>("narrow");
  const [eta, setEta] = useState(0.1);
  const [theta0, setTheta0] = useState<Vec2>(DEFAULT_START);
  const [nonce, setNonce] = useState(0);

  const objective = OBJECTIVES[objectiveKey];
  const limit = LIMITS[objectiveKey];
  const events = useMemo(
    () => descentEvents(objective, theta0, { eta, steps: STEPS, maxNorm: 1e4 }),
    [objective, theta0, eta],
  );
  const player = usePlayer(events.length, {
    interval: 220,
    runKey: `${objectiveKey}|${eta}|${theta0.join(",")}|${nonce}`,
  });

  const event = events[player.index];
  const unstable = eta > limit.value;
  const diverged = events[events.length - 1].phase === "diverged";

  function applyPreset(objective: ObjectiveKey, nextEta: number, start: Vec2 = DEFAULT_START) {
    player.replayNext();
    setObjectiveKey(objective);
    setEta(nextEta);
    setTheta0(start);
    setNonce((n) => n + 1);
  }

  return (
    <div className="flex flex-wrap items-start gap-6">
      <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-2.5 rounded-xl border border-rule bg-ink/85 p-3">
        <DescentFigure
          objective={objective}
          events={events}
          index={player.index}
          eta={eta}
          onMoveStart={setTheta0}
          ariaLabel={`Gradient descent on ${objective.label} with learning rate ${eta}, step ${event.t} of ${STEPS}`}
        />
        <div className="flex flex-wrap items-center gap-3.5 px-1.5 py-1 font-mono text-xs text-body">
          <button
            type="button"
            aria-label="Step back"
            onClick={() => player.seek(player.index - 1)}
            className="h-11 w-11 rounded-lg border border-edge text-base text-paper hover:border-lime"
          >
            ‹
          </button>
          <button
            type="button"
            aria-label={player.playing ? "Pause" : "Play"}
            onClick={player.playing ? player.pause : player.play}
            className="h-11 w-11 rounded-lg bg-lime text-[15px] text-ink"
          >
            {player.playing ? "❚❚" : "▶"}
          </button>
          <button
            type="button"
            aria-label="Step forward"
            onClick={() => player.seek(player.index + 1)}
            className="h-11 w-11 rounded-lg border border-edge text-base text-paper hover:border-lime"
          >
            ›
          </button>
          <label className="sr-only" htmlFor="scrub">Scrub through the run</label>
          <input
            id="scrub"
            type="range"
            min={0}
            max={player.last}
            value={player.index}
            onChange={(e) => player.seek(Number(e.target.value))}
            className="order-last min-w-0 basis-full sm:order-none sm:basis-auto sm:flex-1"
          />
          <span className="ml-auto whitespace-nowrap sm:ml-0">step {String(event.t).padStart(2, "0")} / {STEPS}</span>
        </div>
      </div>

      <aside className="flex min-w-0 flex-[1_1_340px] flex-col gap-4">
        <div className="flex flex-col gap-3.5 rounded-xl border border-rule bg-ink p-[18px]">
          <label htmlFor="eta" className="flex justify-between font-mono text-[13px] text-body">
            <span>learning rate η</span>
            <span className={unstable ? "text-warn" : "text-lime"}>{eta.toFixed(3).replace(/0$/, "")}</span>
          </label>
          <input
            id="eta"
            type="range"
            min={0.005}
            max={0.2}
            step={0.005}
            value={eta}
            onChange={(e) => setEta(Number(e.target.value))}
            className="w-full"
            style={unstable ? { accentColor: "rgb(var(--warn))" } : undefined}
          />
          <p className={`m-0 text-[13px] leading-snug ${unstable ? "text-warn" : "text-muted"}`}>
            {unstable
              ? `η is above ${limit.text} for this valley, so every zig-zag is bigger than the last.${diverged ? " It's gone." : ""}`
              : `Stable while η stays below ${limit.text}.`}
          </p>

          <dl className="grid grid-cols-3 gap-2 font-mono text-xs">
            {[
              ["loss", fmt(event.loss)],
              ["‖∇f‖", fmt(norm(objective.grad(event.theta)))],
              ["θ", `${fmt(event.theta[0])}, ${fmt(event.theta[1])}`],
            ].map(([k, v]) => (
              <div key={k} className="rounded-lg bg-well p-2.5">
                <dt className="text-muted">{k}</dt>
                <dd className="m-0 mt-1 break-words text-[14px] text-paper">{v}</dd>
              </div>
            ))}
          </dl>

          <div className="flex flex-wrap gap-2">
            <span className="w-full font-mono text-xs text-muted">break it</span>
            {PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => applyPreset(p.objective, p.eta)}
                className="flex min-h-[44px] flex-col items-start justify-center rounded-lg border border-edge px-3 py-1.5 text-left text-[13px] text-paper hover:border-lime"
              >
                <span>{p.label}</span>
                <span className={`font-mono text-[11px] ${p.warn ? "text-warn" : "text-muted"}`}>{p.detail}</span>
              </button>
            ))}
            <button
              type="button"
              onClick={() => applyPreset("narrow", 0.1)}
              className="min-h-[44px] rounded-lg px-3 text-[13px] text-body underline decoration-edge underline-offset-4 hover:text-lime"
            >
              Reset
            </button>
          </div>
        </div>

        <CodeListing lines={DESCEND_LISTING} active={event.line} note={describe(event)} warn={event.phase === "diverged"} />
      </aside>
    </div>
  );
}
