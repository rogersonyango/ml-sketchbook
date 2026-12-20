import type { Vec2 } from "./vec";

/**
 * The listing shown next to the figures. Each stage of the computation points
 * at the line that produced it, so the page can light it up.
 */
export const ATTENTION_LISTING = [
  "function attention(Q, K, V, mask) {",
  "  S = Q Kᵀ / √d",
  "  if (mask) S = hide(S, future)",
  "  A = softmax(S, rows)",
  "  return A V",
  "}",
] as const;

/** 1-based line numbers into ATTENTION_LISTING. */
export const ATTENTION_LINE = { scores: 2, mask: 3, softmax: 4, output: 5 } as const;

export type AttentionPhase = "start" | "scores" | "mask" | "softmax" | "output";

export interface AttentionEvent {
  phase: AttentionPhase;
  line: number | null;
}

export interface AttentionOptions {
  /** Rotation of W_q, in degrees. */
  degrees: number;
  /** Stretch of W_q. Bigger means larger scores and a sharper softmax. */
  scale: number;
  /** Hide each word's view of later words (GPT-style). */
  causal: boolean;
  /** Add a positional vector to each word before anything else. */
  positions: boolean;
}

export interface AttentionRun {
  /** The vectors attention actually sees: embeddings, plus positions if switched on. */
  X: Vec2[];
  Q: Vec2[];
  /** Scaled scores before the mask. */
  rawS: number[][];
  /** Scaled scores after the mask; hidden entries are -Infinity. */
  S: number[][];
  /** Attention weights; each row sums to 1. */
  A: number[][];
  /** Each word's output: its weighted mix of the value vectors. */
  O: Vec2[];
  events: AttentionEvent[];
}

/** The same tiny positional encoding as the notebook: each position gets its own point on a circle. */
export function positionVectors(n: number, amplitude = 0.6, freq = 0.9): Vec2[] {
  return Array.from({ length: n }, (_, i) => [amplitude * Math.sin(i * freq), amplitude * Math.cos(i * freq)] as Vec2);
}

/** W_q as a rotation and a stretch: [[s·cos, −s·sin], [s·sin, s·cos]]. */
export function queryMatrix(degrees: number, scale: number): [[number, number], [number, number]] {
  const t = (degrees * Math.PI) / 180;
  return [
    [scale * Math.cos(t), -scale * Math.sin(t)],
    [scale * Math.sin(t), scale * Math.cos(t)],
  ];
}

/** Softmax along a row, after subtracting the row's maximum so exp can't overflow. exp(−∞) = 0 is how masking works. */
export function softmaxRow(row: readonly number[]): number[] {
  const max = Math.max(...row);
  const e = row.map((s) => Math.exp(s - max));
  const sum = e.reduce((a, b) => a + b, 0);
  return e.map((x) => x / sum);
}

/**
 * Scaled dot-product attention with Q = X W_qᵀ and K = V = X. Returns every
 * intermediate result, plus one event per line of the listing for the figure
 * to step through.
 */
export function attention(embeddings: readonly Vec2[], { degrees, scale, causal, positions }: AttentionOptions): AttentionRun {
  const n = embeddings.length;
  const P = positions ? positionVectors(n) : null;
  const X: Vec2[] = embeddings.map((e, i) => (P ? ([e[0] + P[i][0], e[1] + P[i][1]] as Vec2) : ([e[0], e[1]] as Vec2)));
  const W = queryMatrix(degrees, scale);
  const Q: Vec2[] = X.map(([x, y]) => [W[0][0] * x + W[0][1] * y, W[1][0] * x + W[1][1] * y]);
  const d = 2;

  const rawS = Q.map((q) => X.map((k) => (q[0] * k[0] + q[1] * k[1]) / Math.sqrt(d)));
  const S = rawS.map((row) => [...row]);
  if (causal) S.forEach((row, i) => row.forEach((_, j) => j > i && (row[j] = -Infinity)));
  const A = S.map(softmaxRow);
  const O: Vec2[] = A.map((row) => {
    let x = 0;
    let y = 0;
    row.forEach((w, j) => {
      x += w * X[j][0];
      y += w * X[j][1];
    });
    return [x, y];
  });

  const events: AttentionEvent[] = [
    { phase: "start", line: null },
    { phase: "scores", line: ATTENTION_LINE.scores },
    ...(causal ? [{ phase: "mask" as const, line: ATTENTION_LINE.mask }] : []),
    { phase: "softmax", line: ATTENTION_LINE.softmax },
    { phase: "output", line: ATTENTION_LINE.output },
  ];
  return { X, Q, rawS, S, A, O, events };
}
