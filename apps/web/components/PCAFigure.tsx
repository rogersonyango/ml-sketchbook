"use client";

import { useRef, useState } from "react";
import type { Matrix2, PCAEvent, PCARun, Vec2 } from "@ml-sketchbook/core";

/** The figure shows x ∈ [−5, 5], y ∈ [−3, 3] at equal scale. */
const W = 640;
const H = 384;
const PX = 64;
const ARROW = 2.6; // length of v, in data units

const toPx = ([x, y]: Vec2): [number, number] => [W / 2 + x * PX, H / 2 - y * PX];
const toData = (px: number, py: number): Vec2 => [(px - W / 2) / PX, (H / 2 - py) / PX];
const clamp = ([x, y]: Vec2): Vec2 => [Math.min(4.8, Math.max(-4.8, x)), Math.min(2.8, Math.max(-2.8, y))];

/** Axes and radii of the 2-standard-deviation ellipse of a covariance matrix. */
function ellipse(C: Matrix2) {
  const [[a, b], [, d]] = C;
  const tr = a + d;
  const disc = Math.sqrt(((a - d) / 2) ** 2 + b * b);
  const l1 = tr / 2 + disc;
  const l2 = tr / 2 - disc;
  const angle = (Math.atan2(l1 - a, b || 1e-12) * 180) / Math.PI;
  return { rx: 2 * Math.sqrt(Math.max(l1, 0)), ry: 2 * Math.sqrt(Math.max(l2, 0)), angle: b === 0 ? (a >= d ? 0 : 90) : angle };
}

interface Props {
  run: PCARun;
  index: number;
  standardise: boolean;
  /** The starting direction v₀ (unit vector). Its handle can be dragged. */
  start: Vec2;
  onMovePoint?: (i: number, to: Vec2) => void;
  onMoveStart?: (angleDeg: number) => void;
  ariaLabel: string;
}

export function PCAFigure({ run, index, standardise, start, onMovePoint, onMoveStart, ariaLabel }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [drag, setDrag] = useState<{ kind: "point"; i: number } | { kind: "start" } | null>(null);
  const event: PCAEvent = run.events[index];
  const before = event.phase === "start";

  // Raw view: points where they are, origin at their mean. Standardised view: the rescaled points, origin at 0.
  const shown: readonly Vec2[] = before || !standardise ? run.points : run.X;
  const origin: Vec2 = before ? [0, 0] : standardise ? [0, 0] : run.mean;
  const [ox, oy] = toPx(origin);
  const tip = (v: Vec2, len = ARROW): [number, number] => toPx([origin[0] + v[0] * len, origin[1] + v[1] * len]);

  const pathSoFar = event.v ? run.path.slice(0, run.path.indexOf(event.v) + 1) : [];
  const v = event.v;
  const ell = !before && event.phase !== "centre" ? ellipse(run.C) : null;
  const projecting = event.phase === "project";

  function dataPoint(e: React.PointerEvent): Vec2 | null {
    const ctm = svgRef.current?.getScreenCTM();
    if (!ctm) return null;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse());
    return toData(p.x, p.y);
  }

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${W} ${H}`}
      className={`block h-auto w-full select-none touch-none ${drag ? "cursor-grabbing" : ""}`}
      role="img"
      aria-label={ariaLabel}
      onPointerMove={(e) => {
        if (!drag) return;
        const p = dataPoint(e);
        if (!p) return;
        if (drag.kind === "point" && onMovePoint) {
          // Points are always edited in their raw coordinates.
          const raw: Vec2 = standardise && !before ? [run.mean[0] + p[0] * run.scale[0], run.mean[1] + p[1] * run.scale[1]] : p;
          onMovePoint(drag.i, clamp(raw));
        }
        if (drag.kind === "start" && onMoveStart) {
          onMoveStart((Math.atan2(p[1] - origin[1], p[0] - origin[0]) * 180) / Math.PI);
        }
      }}
      onPointerUp={() => setDrag(null)}
      onPointerCancel={() => setDrag(null)}
    >
      <g aria-hidden="true">
        {!before && (
          <>
            <line x1={0} y1={oy} x2={W} y2={oy} stroke="rgb(var(--construct))" strokeDasharray="4 6" />
            <line x1={ox} y1={0} x2={ox} y2={H} stroke="rgb(var(--construct))" strokeDasharray="4 6" />
          </>
        )}

        {ell && (
          <ellipse
            cx={ox}
            cy={oy}
            rx={ell.rx * PX}
            ry={ell.ry * PX}
            transform={`rotate(${-ell.angle} ${ox} ${oy})`}
            fill="rgb(var(--blue))"
            fillOpacity={0.06}
            stroke="rgb(var(--blue))"
            strokeOpacity={0.5}
            strokeDasharray="5 5"
          />
        )}

        {v && (
          <line
            x1={tip(v, -8)[0]}
            y1={tip(v, -8)[1]}
            x2={tip(v, 8)[0]}
            y2={tip(v, 8)[1]}
            stroke="rgb(var(--lime))"
            strokeOpacity={projecting ? 0.7 : 0.25}
            strokeWidth={projecting ? 1.5 : 1}
          />
        )}

        {projecting &&
          v &&
          shown.map((p, i) => {
            const d = [p[0] - origin[0], p[1] - origin[1]];
            const s = d[0] * v[0] + d[1] * v[1];
            const [fx, fy] = toPx([origin[0] + s * v[0], origin[1] + s * v[1]]);
            const [px, py] = toPx(p);
            return (
              <g key={i}>
                <line x1={px} y1={py} x2={fx} y2={fy} stroke="rgb(var(--paper))" strokeOpacity={0.25} />
                <circle cx={fx} cy={fy} r={3} fill="rgb(var(--lime))" />
              </g>
            );
          })}

        {pathSoFar.slice(0, -1).map((u, i) => {
          const [x, y] = tip(u);
          return <line key={i} x1={ox} y1={oy} x2={x} y2={y} stroke="rgb(var(--lime))" strokeOpacity={0.12 + (0.4 * (i + 1)) / pathSoFar.length} strokeWidth={1.5} />;
        })}
      </g>

      {shown.map((p, i) => {
        const [x, y] = toPx(p);
        return (
          <g
            key={i}
            className={onMovePoint ? "cursor-grab" : undefined}
            onPointerDown={(e) => {
              if (!onMovePoint) return;
              svgRef.current?.setPointerCapture(e.pointerId);
              setDrag({ kind: "point", i });
            }}
          >
            <circle cx={x} cy={y} r={10} fill="transparent" />
            <circle cx={x} cy={y} r={4} fill="rgb(var(--blue))" fillOpacity={projecting ? 0.55 : 0.95} />
          </g>
        );
      })}

      {!before && <path d={`M${ox - 6} ${oy} H${ox + 6} M${ox} ${oy - 6} V${oy + 6}`} stroke="rgb(var(--paper))" strokeWidth={2} aria-hidden="true" />}

      {v && (
        <g aria-hidden="true">
          <line x1={ox} y1={oy} x2={tip(v)[0]} y2={tip(v)[1]} stroke="rgb(var(--lime))" strokeWidth={3} />
          <circle cx={tip(v)[0]} cy={tip(v)[1]} r={5} fill="rgb(var(--lime))" />
          <text x={tip(v, ARROW + 0.35)[0]} y={tip(v, ARROW + 0.35)[1] + 4} textAnchor="middle" fontSize={13} fill="rgb(var(--lime))" className="svg-label">
            v
          </text>
        </g>
      )}

      {/* Where v starts: a ring you can drag round, at any point in the run. */}
      {!before && onMoveStart && (
        <g
          role="slider"
          aria-label="Starting direction of v. Drag it round, or use the arrow keys."
          aria-valuenow={Math.round((Math.atan2(start[1], start[0]) * 180) / Math.PI)}
          aria-valuemin={-180}
          aria-valuemax={180}
          tabIndex={0}
          className="cursor-grab outline-none"
          onPointerDown={(e) => {
            svgRef.current?.setPointerCapture(e.pointerId);
            setDrag({ kind: "start" });
          }}
          onKeyDown={(e) => {
            const d = { ArrowLeft: 5, ArrowUp: 5, ArrowRight: -5, ArrowDown: -5 }[e.key];
            if (d === undefined) return;
            e.preventDefault();
            onMoveStart((Math.atan2(start[1], start[0]) * 180) / Math.PI + (e.shiftKey ? 3 * d : d));
          }}
        >
          <line x1={ox} y1={oy} x2={tip(start)[0]} y2={tip(start)[1]} stroke="rgb(var(--paper))" strokeOpacity={0.35} strokeDasharray="3 4" />
          <circle cx={tip(start)[0]} cy={tip(start)[1]} r={20} fill="transparent" />
          <circle cx={tip(start)[0]} cy={tip(start)[1]} r={7} fill="rgb(var(--ink))" stroke="rgb(var(--paper))" strokeWidth={2.5} />
          <text x={tip(start)[0] + 12} y={tip(start)[1] - 10} fontSize={12} fill="rgb(var(--body))" className="svg-label">
            v₀ · drag
          </text>
        </g>
      )}
    </svg>
  );
}

/** The data squashed onto v: one number per point. */
export function ScoreStrip({ scores, ariaLabel }: { scores: readonly number[]; ariaLabel: string }) {
  const max = Math.max(1e-9, ...scores.map(Math.abs));
  const half = (W - 40) / 2;
  return (
    <svg viewBox={`0 0 ${W} 48`} className="block h-auto w-full" role="img" aria-label={ariaLabel}>
      <line x1={20} y1={24} x2={W - 20} y2={24} stroke="rgb(var(--construct))" />
      <line x1={W / 2} y1={16} x2={W / 2} y2={32} stroke="rgb(var(--paper))" strokeWidth={1.5} />
      {scores.map((s, i) => (
        <circle key={i} cx={W / 2 + (s / max) * half} cy={24} r={4} fill="rgb(var(--lime))" fillOpacity={0.75} />
      ))}
      <text x={20} y={44} fontSize={11} fill="rgb(var(--muted))" fontFamily="JetBrains Mono, monospace">
        each point, as one number along v
      </text>
    </svg>
  );
}
