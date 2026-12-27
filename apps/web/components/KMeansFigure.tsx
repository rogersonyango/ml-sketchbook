"use client";

import { useRef, useState } from "react";
import { nearest, type KMeansEvent, type Vec2 } from "@ml-sketchbook/core";

/** The figure shows x ∈ [0, 10], y ∈ [0, 6] at equal scale. */
const W = 640;
const H = 384;
const PX = W / 10;
const CELL = 16; // px; size of the shaded "territory" cells

/**
 * Cluster colours: told apart by lightness as well as hue, so they still read
 * for most colour-blind viewers. The number on each centroid is the backup.
 */
export const CLUSTER_COLOURS = [1, 2, 3, 4, 5, 6].map((i) => `rgb(var(--cat${i}))`);
const UNASSIGNED = "rgb(var(--muted))";

const toPx = ([x, y]: Vec2): [number, number] => [x * PX, H - y * PX];
const clamp = ([x, y]: Vec2): Vec2 => [Math.min(9.8, Math.max(0.2, x)), Math.min(5.8, Math.max(0.2, y))];

interface Props {
  points: readonly Vec2[];
  events: KMeansEvent[];
  index: number;
  /** Starting centroids. Each one can be dragged. */
  init: readonly Vec2[];
  onMoveStart?: (j: number, to: Vec2) => void;
  ariaLabel: string;
}

export function KMeansFigure({ points, events, index, init, onMoveStart, ariaLabel }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [dragging, setDragging] = useState<number | null>(null);
  const event = events[index];
  const labels = event.labels;

  // Where each centroid has been so far, for the faint trails.
  const trails = init.map((_, j) =>
    events
      .slice(0, index + 1)
      .filter((e) => e.phase === "start" || e.phase === "update")
      .map((e) => e.centroids[j]),
  );

  // Shade each cell of the plane by its nearest centroid: the "territory" each one claims.
  const territory: { x: number; y: number; j: number }[] = [];
  if (labels) {
    for (let y = 0; y < H; y += CELL) {
      for (let x = 0; x < W; x += CELL) {
        territory.push({ x, y, j: nearest([(x + CELL / 2) / PX, (H - y - CELL / 2) / PX], event.centroids) });
      }
    }
  }

  function dataPoint(e: React.PointerEvent): Vec2 | null {
    const ctm = svgRef.current?.getScreenCTM();
    if (!ctm) return null;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse());
    return clamp([p.x / PX, (H - p.y) / PX]);
  }

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${W} ${H}`}
      className={`block h-auto w-full select-none ${onMoveStart ? "touch-none" : ""} ${dragging !== null ? "cursor-grabbing" : ""}`}
      role="img"
      aria-label={ariaLabel}
      onPointerMove={(e) => {
        if (dragging === null || !onMoveStart) return;
        const p = dataPoint(e);
        if (p) onMoveStart(dragging, p);
      }}
      onPointerUp={() => setDragging(null)}
      onPointerCancel={() => setDragging(null)}
    >
      <g aria-hidden="true">
        {territory.map((c) => (
          <rect key={`${c.x},${c.y}`} x={c.x} y={c.y} width={CELL} height={CELL} fill={CLUSTER_COLOURS[c.j]} fillOpacity={0.07} />
        ))}

        {event.phase === "assign" &&
          labels &&
          points.map((p, i) => {
            const [x1, y1] = toPx(p);
            const [x2, y2] = toPx(event.centroids[labels[i]]);
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={CLUSTER_COLOURS[labels[i]]} strokeOpacity={0.22} />;
          })}

        {trails.map((trail, j) =>
          trail.length > 1 ? (
            <polyline
              key={j}
              points={trail.map((c) => toPx(c).join(",")).join(" ")}
              fill="none"
              stroke={CLUSTER_COLOURS[j]}
              strokeOpacity={0.55}
              strokeWidth={1.5}
              strokeDasharray="3 4"
            />
          ) : null,
        )}

        {points.map((p, i) => {
          const [x, y] = toPx(p);
          return <circle key={i} cx={x} cy={y} r={3.6} fill={labels ? CLUSTER_COLOURS[labels[i]] : UNASSIGNED} fillOpacity={0.9} />;
        })}

        {event.phase === "update" &&
          event.previous?.map((prev, j) => {
            const [x1, y1] = toPx(prev);
            const [x2, y2] = toPx(event.centroids[j]);
            return <line key={j} x1={x1} y1={y1} x2={x2} y2={y2} stroke="rgb(var(--paper))" strokeWidth={2} />;
          })}

        {event.centroids.map((c, j) => {
          const [x, y] = toPx(c);
          return (
            <g key={j}>
              <circle cx={x} cy={y} r={11} fill="rgb(var(--ink))" stroke={CLUSTER_COLOURS[j]} strokeWidth={3} />
              <text x={x} y={y + 4} textAnchor="middle" fontSize={11} fontWeight={600} fill={CLUSTER_COLOURS[j]} fontFamily="JetBrains Mono, monospace">
                {j + 1}
              </text>
            </g>
          );
        })}
      </g>

      {/* Starting positions: hollow rings you can drag, wherever the run has got to. */}
      {init.map((c, j) => {
        const [x, y] = toPx(c);
        const atStart = index === 0;
        return (
          <g
            key={j}
            role={onMoveStart ? "slider" : undefined}
            aria-label={onMoveStart ? `Starting position of centroid ${j + 1}. Drag, or use the arrow keys.` : undefined}
            aria-valuetext={`(${c[0].toFixed(1)}, ${c[1].toFixed(1)})`}
            tabIndex={onMoveStart ? 0 : undefined}
            className={onMoveStart ? "cursor-grab outline-none" : undefined}
            onPointerDown={(e) => {
              if (!onMoveStart) return;
              svgRef.current?.setPointerCapture(e.pointerId);
              setDragging(j);
            }}
            onKeyDown={(e) => {
              if (!onMoveStart) return;
              const s = e.shiftKey ? 0.5 : 0.1;
              const d: Record<string, Vec2> = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, s], ArrowDown: [0, -s] };
              if (!d[e.key]) return;
              e.preventDefault();
              onMoveStart(j, clamp([c[0] + d[e.key][0], c[1] + d[e.key][1]]));
            }}
          >
            <circle cx={x} cy={y} r={20} fill="transparent" />
            {!atStart && <circle cx={x} cy={y} r={6} fill="rgb(var(--ink))" stroke="rgb(var(--paper))" strokeWidth={2} />}
          </g>
        );
      })}
    </svg>
  );
}
