"use client";

import { useRef, useState } from "react";
import type { DescentEvent, Objective, Vec2 } from "@ml-sketchbook/core";
import { useTouchHandles } from "./useTouchHandles";

const W = 640;
const H = 320;
const X_MIN = -3;
const X_MAX = 3;
const Y_MIN = -1.5;
const Y_MAX = 1.5;
const PX = W / (X_MAX - X_MIN);
const LEVELS = [0.25, 1, 2.25, 4, 6.25, 9, 12.25, 16];

const toPx = ([x, y]: Vec2): [number, number] => [(x - X_MIN) * PX, (Y_MAX - y) * PX];
const clampDomain = ([x, y]: Vec2): Vec2 => [
  Math.min(X_MAX - 0.1, Math.max(X_MIN + 0.1, x)),
  Math.min(Y_MAX - 0.1, Math.max(Y_MIN + 0.1, y)),
];

interface Props {
  objective: Objective;
  events: DescentEvent[];
  index: number;
  eta: number;
  onMoveStart?: (theta0: Vec2) => void;
  labels?: boolean;
  ariaLabel: string;
}

export function DescentFigure({ objective, events, index, eta, onMoveStart, labels = true, ariaLabel }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  useTouchHandles(svgRef);
  const [dragging, setDragging] = useState(false);

  const shown = events.slice(0, index + 1);
  const path = shown.filter((e) => e.phase !== "grad").map((e) => e.theta);
  const current = shown[shown.length - 1];
  const start = events[0].theta;
  // Contours of a·x² + b·y² are ellipses; read a and b back off the objective.
  const [a, b] = [objective.f([1, 0]), objective.f([0, 1])];
  const [cx, cy] = toPx(objective.minimum);
  const [sx, sy] = toPx(start);
  const [px, py] = toPx(current.theta);
  const preview = current.phase === "grad" && current.g ? toPx([current.theta[0] - eta * current.g[0], current.theta[1] - eta * current.g[1]]) : null;

  function dataPoint(e: React.PointerEvent): Vec2 | null {
    const svg = svgRef.current;
    const ctm = svg?.getScreenCTM();
    if (!svg || !ctm) return null;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse());
    return clampDomain([p.x / PX + X_MIN, Y_MAX - p.y / PX]);
  }

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${W} ${H}`}
      className={`block h-auto w-full select-none ${dragging ? "cursor-grabbing" : ""}`}
      role={onMoveStart ? "group" : "img"}
      aria-label={ariaLabel}
      onPointerMove={(e) => {
        if (!dragging || !onMoveStart) return;
        const p = dataPoint(e);
        if (p) onMoveStart(p);
      }}
      onPointerUp={() => setDragging(false)}
      onPointerCancel={() => setDragging(false)}
    >
      <defs>
        <clipPath id="plot-area">
          <rect width={W} height={H} />
        </clipPath>
      </defs>

      <g clipPath="url(#plot-area)">
        <line x1={0} y1={cy} x2={W} y2={cy} stroke="rgb(var(--construct))" strokeDasharray="4 6" />
        <line x1={cx} y1={0} x2={cx} y2={H} stroke="rgb(var(--construct))" strokeDasharray="4 6" />
        {LEVELS.map((c, i) => (
          <ellipse
            key={c}
            cx={cx}
            cy={cy}
            rx={Math.sqrt(c / a) * PX}
            ry={Math.sqrt(c / b) * PX}
            fill="none"
            stroke="rgb(var(--blue))"
            strokeOpacity={Math.max(0.12, 0.85 - i * 0.1)}
          />
        ))}

        <polyline
          points={path.map((t) => toPx(t).join(",")).join(" ")}
          fill="none"
          stroke="rgb(var(--lime))"
          strokeWidth={2.5}
          strokeLinejoin="round"
        />
        {path.slice(1, -1).map((t, i) => {
          const [x, y] = toPx(t);
          return <circle key={i} cx={x} cy={y} r={3.5} fill="rgb(var(--lime))" />;
        })}

        {preview && (
          <line x1={px} y1={py} x2={preview[0]} y2={preview[1]} stroke="rgb(var(--lime))" strokeWidth={1.5} strokeDasharray="4 4" />
        )}
      </g>

      <path d={`M${cx - 5} ${cy} H${cx + 5} M${cx} ${cy - 5} V${cy + 5}`} stroke="rgb(var(--paper))" strokeWidth={1.5} />
      {index > 0 && <circle cx={px} cy={py} r={7} fill="rgb(var(--ink))" stroke="rgb(var(--lime))" strokeWidth={3} />}

      <g
        data-handle={onMoveStart ? "" : undefined}
        role={onMoveStart ? "slider" : undefined}
        aria-label={onMoveStart ? "Starting point θ₀. Drag to move." : undefined}
        aria-valuetext={`θ₀ = (${start[0].toFixed(2)}, ${start[1].toFixed(2)})`}
        className={onMoveStart ? "cursor-grab outline-none" : undefined}
        tabIndex={onMoveStart ? 0 : undefined}
        onPointerDown={(e) => {
          if (!onMoveStart) return;
          svgRef.current?.setPointerCapture(e.pointerId);
          setDragging(true);
        }}
        onKeyDown={(e) => {
          if (!onMoveStart) return;
          const step = e.shiftKey ? 0.5 : 0.1;
          const moves: Record<string, Vec2> = {
            ArrowLeft: [-step, 0],
            ArrowRight: [step, 0],
            ArrowUp: [0, step],
            ArrowDown: [0, -step],
          };
          const d = moves[e.key];
          if (!d) return;
          e.preventDefault();
          onMoveStart(clampDomain([start[0] + d[0], start[1] + d[1]]));
        }}
      >
        <circle cx={sx} cy={sy} r={22} fill="transparent" className="touch-target" />
        <circle cx={sx} cy={sy} r={7} fill="rgb(var(--ink))" stroke="rgb(var(--paper))" strokeWidth={2.5} />
      </g>

      {labels && (
        <g fontSize={12} fill="rgb(var(--body))" className="svg-label">
          <text x={Math.min(sx + 14, W - 150)} y={Math.min(sy + 18, H - 8)}>θ₀ · drag me</text>
          <text x={cx + 10} y={cy + 20} fill="rgb(var(--paper))">minimum</text>
        </g>
      )}
    </svg>
  );
}
