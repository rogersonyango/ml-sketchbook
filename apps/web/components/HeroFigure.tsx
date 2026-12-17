"use client";

import { useMemo, useState } from "react";
import { descentEvents, narrowValley, type Vec2 } from "@ml-sketchbook/core";
import { DescentFigure } from "./DescentFigure";
import { usePlayer } from "./usePlayer";
import { fmt } from "@/lib/format";

const ETA = 0.1;
const STEPS = 40;

/** The homepage figure: plays on a loop, and the start point can still be dragged. */
export function HeroFigure() {
  const [theta0, setTheta0] = useState<Vec2>([-2.5, 0.9]);
  const events = useMemo(() => descentEvents(narrowValley, theta0, { eta: ETA, steps: STEPS }), [theta0]);
  const player = usePlayer(events.length, { interval: 140, loop: true, autoplay: true, runKey: theta0.join(",") });
  const event = events[player.index];

  return (
    <figure className="relative m-0 min-w-0 flex-[1_1_520px]">
      <div className="pointer-events-none absolute right-2 top-0 font-mono text-[13px] leading-[1.6] text-body">
        <div className="text-lime">η = {ETA.toFixed(2)}</div>
        <div>step {String(event.t).padStart(2, "0")} / {STEPS}</div>
        <div>loss {fmt(event.loss)}</div>
      </div>
      <div className="pt-16">
        <DescentFigure
          objective={narrowValley}
          events={events}
          index={player.index}
          eta={ETA}
          onMoveStart={setTheta0}
          ariaLabel="Gradient descent zig-zagging down a narrow valley to its minimum. Drag the start point to move it."
        />
      </div>
      <figcaption className="sr-only">Gradient descent on f(x, y) = x² + 8y² with learning rate 0.1.</figcaption>
    </figure>
  );
}
