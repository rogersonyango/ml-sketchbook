"use client";

import { useRef } from "react";
import type { Labelled, TreeNode, Vec2 } from "@ml-sketchbook/core";

export const CLASS_COLOURS = ["rgb(var(--blue))", "rgb(var(--lime))"] as const;
const FEATURE = ["x", "y"] as const;

/* ───────────────────────── The plot ───────────────────────── */

/** The plot shows x ∈ [0, 10], y ∈ [0, 6] at equal scale. */
const W = 640;
const H = 384;
const PX = 64;
const toPx = ([x, y]: Vec2): [number, number] => [x * PX, H - y * PX];

/** A class-0 point is a circle and a class-1 point a square, so they differ in shape as well as colour. */
function Mark({ p, cls, hollow = false }: { p: Vec2; cls: number; hollow?: boolean }) {
  const [x, y] = toPx(p);
  const colour = CLASS_COLOURS[cls];
  const paint = hollow ? { fill: "none", stroke: colour, strokeWidth: 1.5 } : { fill: colour };
  return cls === 0 ? <circle cx={x} cy={y} r={4.2} {...paint} /> : <rect x={x - 3.8} y={y - 3.8} width={7.6} height={7.6} {...paint} />;
}

interface PlotProps {
  nodes: TreeNode[];
  current: number | null;
  highlight: number | null;
  train: Labelled;
  test: Labelled | null;
  onAdd?: (p: Vec2) => void;
  onRemove?: (i: number) => void;
  ariaLabel: string;
}

export function TreePlot({ nodes, current, highlight, train, test, onAdd, onRemove, ariaLabel }: PlotProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const boxPx = (n: TreeNode) => ({ x: n.box.x0 * PX, y: H - n.box.y1 * PX, width: (n.box.x1 - n.box.x0) * PX, height: (n.box.y1 - n.box.y0) * PX });
  const cur = current === null ? null : nodes[current];
  const hi = highlight === null ? null : nodes[highlight];

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${W} ${H}`}
      className={`block h-auto w-full select-none ${onAdd ? "cursor-crosshair" : ""}`}
      role="img"
      aria-label={ariaLabel}
      onPointerDown={(e) => {
        if (!onAdd || e.target !== e.currentTarget) return;
        const ctm = svgRef.current?.getScreenCTM();
        if (!ctm) return;
        const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse());
        onAdd([Math.round((p.x / PX) * 100) / 100, Math.round(((H - p.y) / PX) * 100) / 100]);
      }}
    >
      <g pointerEvents="none">
        {nodes
          .filter((n) => n.status === "leaf")
          .map((n) => (
            <rect key={n.id} {...boxPx(n)} fill={CLASS_COLOURS[n.prediction]} fillOpacity={0.13} />
          ))}

        {nodes
          .filter((n) => n.status === "split" && n.split)
          .map((n) => {
            const { feature, threshold } = n.split!;
            const [x1, y1] = feature === 0 ? toPx([threshold, n.box.y0]) : toPx([n.box.x0, threshold]);
            const [x2, y2] = feature === 0 ? toPx([threshold, n.box.y1]) : toPx([n.box.x1, threshold]);
            const now = n.id === current;
            return <line key={n.id} x1={x1} y1={y1} x2={x2} y2={y2} stroke={now ? "rgb(var(--lime))" : "rgb(var(--paper))"} strokeOpacity={now ? 1 : 0.55} strokeWidth={now ? 3 : 1.5} />;
          })}

        {test?.X.map((p, i) => <Mark key={`t${i}`} p={p} cls={test.y[i]} hollow />)}
      </g>

      {train.X.map((p, i) => (
        <g
          key={i}
          className={onRemove ? "cursor-pointer" : undefined}
          onPointerDown={(e) => {
            if (!onRemove) return;
            e.stopPropagation();
            onRemove(i);
          }}
        >
          <circle cx={toPx(p)[0]} cy={toPx(p)[1]} r={8} fill="transparent" />
          <Mark p={p} cls={train.y[i]} />
        </g>
      ))}

      <g pointerEvents="none">
        {cur && <rect {...boxPx(cur)} fill="none" stroke="rgb(var(--lime))" strokeWidth={2} strokeDasharray="6 4" />}
        {hi && hi.id !== cur?.id && <rect {...boxPx(hi)} fill="rgb(var(--paper))" fillOpacity={0.06} stroke="rgb(var(--paper))" strokeWidth={2} />}
      </g>
    </svg>
  );
}

/* ─────────────────────── The tree diagram ─────────────────────── */

interface DiagramProps {
  nodes: TreeNode[];
  current: number | null;
  highlight: number | null;
  onHighlight: (id: number | null) => void;
}

/** Leaves and pending nodes sit side by side in visit order; each parent sits above the middle of its children. */
function layout(nodes: TreeNode[]) {
  const pos = new Map<number, { x: number; y: number }>();
  let slot = 0;
  const place = (id: number): number => {
    const n = nodes[id];
    let x: number;
    if (n.status === "split" && n.children) {
      const a = place(n.children[0]);
      const b = place(n.children[1]);
      x = (a + b) / 2;
    } else {
      x = slot++;
    }
    pos.set(id, { x, y: n.depth });
    return x;
  };
  place(0);
  return { pos, slots: slot, depth: Math.max(...nodes.map((n) => n.depth)) };
}

export function TreeDiagram({ nodes, current, highlight, onHighlight }: DiagramProps) {
  const { pos, slots, depth } = layout(nodes);
  const compact = slots > 12;
  const SLOT = compact ? 26 : 96;
  const LEVEL = compact ? 46 : 72;
  const NW = 84;
  const NH = 38;
  const pad = compact ? 16 : NW / 2 + 4;
  const width = Math.max(slots * SLOT + 2 * pad - SLOT, 2 * pad);
  const height = depth * LEVEL + (compact ? 32 : NH + 16);
  const at = (id: number) => {
    const p = pos.get(id)!;
    return { cx: pad + p.x * SLOT, cy: (compact ? 16 : NH / 2 + 8) + p.y * LEVEL };
  };

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="block h-auto w-full"
      style={{ maxHeight: 420, maxWidth: compact ? "100%" : Math.max(width, 240) }}
      role="group"
      aria-label={`The tree so far: ${nodes.length} nodes`}
    >
      {nodes.map((n) =>
        n.parent === null ? null : (
          <line key={`e${n.id}`} x1={at(n.parent).cx} y1={at(n.parent).cy} x2={at(n.id).cx} y2={at(n.id).cy} stroke="rgb(var(--construct))" strokeWidth={1.5} />
        ),
      )}
      {nodes.map((n) => {
        const { cx, cy } = at(n.id);
        const isCurrent = n.id === current;
        const isHi = n.id === highlight;
        const fill = n.status === "leaf" ? CLASS_COLOURS[n.prediction] : "rgb(var(--well))";
        const stroke = isCurrent ? "rgb(var(--lime))" : isHi ? "rgb(var(--paper))" : n.status === "pending" ? "rgb(var(--construct))" : "rgb(var(--edge))";
        const label =
          n.status === "split"
            ? `Question: is ${FEATURE[n.split!.feature]} below ${n.split!.threshold.toFixed(2)}? ${n.counts[0] + n.counts[1]} points.`
            : n.status === "leaf"
              ? `Leaf predicting class ${n.prediction}: ${n.counts[0]} and ${n.counts[1]} points of each class.`
              : `Not grown yet: ${n.counts[0] + n.counts[1]} points.`;
        return (
          <g
            key={n.id}
            tabIndex={0}
            role="button"
            aria-label={label}
            className="cursor-pointer outline-none"
            onMouseEnter={() => onHighlight(n.id)}
            onMouseLeave={() => onHighlight(null)}
            onFocus={() => onHighlight(n.id)}
            onBlur={() => onHighlight(null)}
          >
            {compact ? (
              <circle cx={cx} cy={cy} r={8} fill={fill} fillOpacity={n.status === "leaf" ? 0.85 : 1} stroke={stroke} strokeWidth={isCurrent || isHi ? 3 : 1.5} strokeDasharray={n.status === "pending" ? "3 3" : undefined} />
            ) : (
              <>
                <rect x={cx - NW / 2} y={cy - NH / 2} width={NW} height={NH} rx={8} fill={fill} fillOpacity={n.status === "leaf" ? 0.22 : 1} stroke={stroke} strokeWidth={isCurrent || isHi ? 2.5 : 1.5} strokeDasharray={n.status === "pending" ? "4 3" : undefined} />
                <text x={cx} y={cy - 3} textAnchor="middle" fontSize={12} fill="rgb(var(--paper))" fontFamily="JetBrains Mono, monospace">
                  {n.status === "split" ? `${FEATURE[n.split!.feature]} < ${n.split!.threshold.toFixed(2)}` : n.status === "leaf" ? `class ${n.prediction}` : "…"}
                </text>
                <text x={cx} y={cy + 12} textAnchor="middle" fontSize={10.5} fill="rgb(var(--body))" fontFamily="JetBrains Mono, monospace">
                  {n.counts[0]} · {n.counts[1]}
                </text>
              </>
            )}
          </g>
        );
      })}
    </svg>
  );
}
