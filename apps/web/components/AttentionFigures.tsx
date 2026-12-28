"use client";

import { useRef, useState } from "react";
import type { AttentionPhase, AttentionRun, Vec2 } from "@ml-sketchbook/core";
import { useTouchHandles } from "./useTouchHandles";

const pct = (w: number) => `${Math.round(w * 100)}%`;
const after = (phase: AttentionPhase, ...phases: AttentionPhase[]) => phases.includes(phase);

interface SentenceProps {
  tokens: string[];
  run: AttentionRun;
  phase: AttentionPhase;
  focus: number;
  onFocus: (i: number) => void;
}

export function SentenceArcs({ tokens, run, phase, focus, onFocus }: SentenceProps) {
  const n = tokens.length;
  const W = 600;
  const col = W / n;
  const cx = (i: number) => (i + 0.5) * col;
  const weights = after(phase, "softmax", "output") ? run.A[focus] : null;

  return (
    <div>
      <svg viewBox={`0 0 ${W} 110`} className="block h-auto w-full" aria-hidden="true">
        {weights?.map((w, j) => {
          if (w < 0.005) return null;
          if (j === focus) {
            return <circle key={j} cx={cx(j)} cy={86} r={14} fill="none" stroke="rgb(var(--lime))" strokeOpacity={0.35 + 0.65 * w} strokeWidth={1 + 9 * w} />;
          }
          const h = 26 + 14 * Math.abs(j - focus);
          return (
            <path
              key={j}
              d={`M${cx(focus)} 100 Q${(cx(focus) + cx(j)) / 2} ${100 - 2 * h} ${cx(j)} 100`}
              fill="none"
              stroke="rgb(var(--lime))"
              strokeOpacity={0.35 + 0.65 * w}
              strokeWidth={1 + 9 * w}
              strokeLinecap="round"
            />
          );
        })}
      </svg>
      <div className="grid" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
        {tokens.map((t, i) => {
          const masked = run.S[focus][i] === -Infinity && after(phase, "mask", "softmax", "output");
          return (
            <button
              key={i}
              type="button"
              aria-pressed={i === focus}
              onClick={() => onFocus(i)}
              className={`mx-auto flex min-h-[44px] flex-col items-center justify-center rounded-lg px-2 ${i === focus ? "bg-lime text-ink" : masked ? "text-muted" : "text-paper hover:bg-well"}`}
            >
              <span className="font-display text-[19px] font-semibold leading-tight">{t}</span>
              <span className={`font-mono text-[11px] ${i === focus ? "text-ink" : "text-body"}`}>
                {weights ? pct(weights[i]) : masked ? "hidden" : "\u00a0"}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

const PW = 560;
const PH = 420;
const PX = 70;
const toPx = ([x, y]: Vec2): [number, number] => [PW / 2 + x * PX, PH / 2 - y * PX];
const clamp = ([x, y]: Vec2): Vec2 => [Math.min(3.8, Math.max(-3.8, x)), Math.min(2.8, Math.max(-2.8, y))];

interface PlaneProps {
  tokens: string[];
  run: AttentionRun;
  phase: AttentionPhase;
  focus: number;
  onMove?: (j: number, to: Vec2) => void;
}

export function VectorPlane({ tokens, run, phase, focus, onMove }: PlaneProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  useTouchHandles(svgRef);
  const [drag, setDrag] = useState<number | null>(null);
  const [ox, oy] = toPx([0, 0]);
  const weights = after(phase, "softmax", "output") ? run.A[focus] : null;
  const scores = phase === "scores" ? run.rawS[focus] : phase === "mask" ? run.S[focus] : null;
  const q = run.Q[focus];
  const o = run.O[focus];

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${PW} ${PH}`}
      className={`block h-auto w-full select-none ${drag !== null ? "cursor-grabbing" : ""}`}
      role="img"
      aria-label={`Word vectors. The query for "${tokens[focus]}" is the arrow labelled query.${onMove ? " Drag any word's arrow tip to move it." : ""}`}
      onPointerMove={(e) => {
        if (drag === null || !onMove) return;
        const ctm = svgRef.current?.getScreenCTM();
        if (!ctm) return;
        const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse());
        onMove(drag, clamp([(p.x - PW / 2) / PX, (PH / 2 - p.y) / PX]));
      }}
      onPointerUp={() => setDrag(null)}
      onPointerCancel={() => setDrag(null)}
    >
      <defs>
        <marker id="head-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill="rgb(var(--blue))" />
        </marker>
        <marker id="head-lime" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill="rgb(var(--lime))" />
        </marker>
      </defs>
      <line x1={0} y1={oy} x2={PW} y2={oy} stroke="rgb(var(--construct))" strokeDasharray="4 6" />
      <line x1={ox} y1={0} x2={ox} y2={PH} stroke="rgb(var(--construct))" strokeDasharray="4 6" />

      {run.X.map((k, j) => {
        const [x, y] = toPx(k);
        const w = weights ? weights[j] : null;
        const masked = run.S[focus][j] === -Infinity && after(phase, "mask", "softmax", "output");
        const opacity = masked ? 0.2 : w === null ? 0.85 : 0.25 + 0.75 * Math.min(1, w * 2);
        const len = Math.hypot(k[0], k[1]) * PX;
        const lx = x + (len > 1 ? ((x - ox) / len) * 16 : 0);
        const ly = y + (len > 1 ? ((y - oy) / len) * 16 : 0);
        return (
          <g key={j}>
            <line x1={ox} y1={oy} x2={x} y2={y} stroke="rgb(var(--blue))" strokeOpacity={opacity} strokeWidth={w === null ? 2 : 1.5 + 4 * w} markerEnd="url(#head-blue)" />
            <text x={lx} y={ly + 4} textAnchor="middle" fontSize={14} fill="rgb(var(--paper))" fillOpacity={masked ? 0.35 : 1} className="svg-label" fontFamily="Inter, sans-serif">
              {tokens[j]}
              {scores && scores[j] !== -Infinity ? ` ${scores[j].toFixed(1)}` : ""}
            </text>
          </g>
        );
      })}

      <line x1={ox} y1={oy} x2={toPx(q)[0]} y2={toPx(q)[1]} stroke="rgb(var(--lime))" strokeWidth={3} markerEnd="url(#head-lime)" />
      <text x={toPx(q)[0] + 8} y={toPx(q)[1] - 8} fontSize={13} fill="rgb(var(--lime))" className="svg-label">
        query · {tokens[focus]}
      </text>

      {phase === "output" && (
        <g>
          <line x1={ox} y1={oy} x2={toPx(o)[0]} y2={toPx(o)[1]} stroke="rgb(var(--paper))" strokeWidth={1.5} strokeDasharray="4 4" />
          <rect x={toPx(o)[0] - 7} y={toPx(o)[1] - 7} width={14} height={14} transform={`rotate(45 ${toPx(o)[0]} ${toPx(o)[1]})`} fill="rgb(var(--paper))" />
          <text x={toPx(o)[0] + 12} y={toPx(o)[1] + 18} fontSize={12} fill="rgb(var(--paper))" className="svg-label">
            output
          </text>
        </g>
      )}

      {onMove &&
        run.X.map((k, j) => {
          const [x, y] = toPx(k);
          return (
            <circle
              key={`h${j}`}
              cx={x}
              cy={y}
              r={16}
              fill="transparent"
              data-handle=""
              className="touch-target cursor-grab"
              onPointerDown={(e) => {
                svgRef.current?.setPointerCapture(e.pointerId);
                setDrag(j);
              }}
            />
          );
        })}
    </svg>
  );
}

interface MatrixProps {
  tokens: string[];
  run: AttentionRun;
  phase: AttentionPhase;
  focus: number;
  onFocus: (i: number) => void;
}

export function AttentionMatrix({ tokens, run, phase, focus, onFocus }: MatrixProps) {
  const showWeights = after(phase, "softmax", "output");
  const showScores = after(phase, "scores", "mask");
  const showMask = after(phase, "mask", "softmax", "output");

  return (
    <table className="w-full table-fixed border-separate border-spacing-[3px] font-mono text-[11px]">
      <caption className="mb-1.5 text-left text-[12px] text-muted">
        {showWeights ? "weights A: each row sums to 100%" : showScores ? "scores S = q·k / √2" : "nothing computed yet"}
      </caption>
      <thead>
        <tr>
          <th scope="col" className="w-[58px]">
            <span className="sr-only">Query word</span>
          </th>
          {tokens.map((t, j) => (
            <th key={j} scope="col" className="truncate pb-1 font-normal text-body">
              {t}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {tokens.map((t, i) => {
          const row = phase === "scores" ? run.rawS[i] : run.S[i];
          const finite = row.filter((s) => s !== -Infinity);
          const lo = Math.min(...finite);
          const hi = Math.max(...finite);
          return (
            <tr key={i}>
              <th scope="row" className="p-0 text-right font-normal">
                <button
                  type="button"
                  aria-pressed={i === focus}
                  onClick={() => onFocus(i)}
                  className={`min-h-[30px] w-full truncate rounded px-1.5 text-right ${i === focus ? "bg-lime text-ink" : "text-body hover:text-lime"}`}
                >
                  {t}
                </button>
              </th>
              {row.map((s, j) => {
                const masked = s === -Infinity && showMask;
                const w = run.A[i][j];
                const strength = showWeights ? w : showScores && s !== -Infinity ? (hi > lo ? (s - lo) / (hi - lo) : 0.5) * 0.4 : 0;
                // Skips the middle shades, where neither dark nor light text is readable.
                const shade = showWeights && strength > 0.35 ? Math.max(strength, 0.6) : strength;
                return (
                  <td
                    key={j}
                    className={`h-[30px] rounded text-center ${i === focus ? "outline outline-1 outline-lime/60" : ""}`}
                    style={{
                      background: masked
                        ? "repeating-linear-gradient(45deg, rgb(var(--well)) 0 4px, rgb(var(--rule)) 4px 8px)"
                        : showWeights
                          ? `rgb(var(--lime) / ${shade})`
                          : `rgb(var(--blue) / ${shade})`,
                      color: shade >= 0.6 ? "rgb(var(--on-accent))" : "rgb(var(--paper))",
                    }}
                  >
                    {masked ? "" : showWeights ? Math.round(w * 100) : showScores && s !== -Infinity ? s.toFixed(1) : "·"}
                  </td>
                );
              })}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
