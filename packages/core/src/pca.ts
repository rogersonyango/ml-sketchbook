import type { Vec2 } from "./vec";

/**
 * The listing shown next to the figure. Each event points at the line that
 * produced it, so the page can light it up as the figure moves.
 */
export const PCA_LISTING = [
  "function* pca(points, v) {",
  "  X = points - mean(points)",
  "  C = Xᵀ X / (n - 1)",
  "  v = v / |v|",
  "  while (v is still turning) {",
  "    v = C v / |C v|",
  "    yield v",
  "  }",
  "  return X · v",
  "}",
] as const;

/** 1-based line numbers into PCA_LISTING. */
export const PCA_LINE = { centre: 2, covariance: 3, init: 4, converged: 5, iterate: 6, project: 9 } as const;

/** A symmetric 2×2 matrix [[a, b], [b, d]]. */
export type Matrix2 = readonly [readonly [number, number], readonly [number, number]];

export type PCAPhase = "start" | "centre" | "covariance" | "init" | "iterate" | "converged" | "max-iter" | "project";

export interface PCAEvent {
  phase: PCAPhase;
  /** Power-iteration steps taken so far. */
  step: number;
  line: number | null;
  /** The current direction (unit length), once there is one. */
  v: Vec2 | null;
  /** vᵀCv: how much variance lies along v. Equals the top eigenvalue at convergence. */
  lambda: number | null;
  /** lambda / total variance. */
  explained: number | null;
}

export interface PCARun {
  /** The original points. */
  points: readonly Vec2[];
  mean: Vec2;
  /** Per-feature standard deviation used to rescale (1, 1 when not standardising). */
  scale: Vec2;
  /** Centred (and maybe standardised) points. */
  X: Vec2[];
  C: Matrix2;
  /** Every direction v took, starting with the normalised v₀. */
  path: Vec2[];
  converged: boolean;
  /** Each point's position along the final v. */
  scores: number[];
  events: PCAEvent[];
}

export interface PCAOptions {
  /** Divide each feature by its standard deviation after centring. */
  standardise?: boolean;
  maxIter?: number;
  /** Stop once 1 − |v_new · v| drops below this. */
  tol?: number;
}

const unit = (v: Vec2): Vec2 => {
  const n = Math.hypot(v[0], v[1]);
  return [v[0] / n, v[1] / n];
};
const times = (C: Matrix2, v: Vec2): Vec2 => [C[0][0] * v[0] + C[0][1] * v[1], C[1][0] * v[0] + C[1][1] * v[1]];
const dot = (a: Vec2, b: Vec2) => a[0] * b[0] + a[1] * b[1];

export function mean2(points: readonly Vec2[]): Vec2 {
  let x = 0;
  let y = 0;
  for (const p of points) {
    x += p[0];
    y += p[1];
  }
  return [x / points.length, y / points.length];
}

/** Sample covariance of already-centred points: XᵀX / (n − 1). */
export function covariance(X: readonly Vec2[]): Matrix2 {
  let a = 0;
  let b = 0;
  let d = 0;
  for (const [x, y] of X) {
    a += x * x;
    b += x * y;
    d += y * y;
  }
  const k = X.length - 1;
  return [
    [a / k, b / k],
    [b / k, d / k],
  ];
}

/** Unit vector at an angle in degrees, measured anticlockwise from the x-axis. */
export const direction = (deg: number): Vec2 => [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)];

/**
 * PCA's first component by power iteration. Returns the whole run, with an
 * event for each step the figure draws: centre, covariance, start, each
 * turn of v, and the final projection.
 */
export function pca(points: readonly Vec2[], v0: Vec2, { standardise = false, maxIter = 60, tol = 1e-10 }: PCAOptions = {}): PCARun {
  const events: PCAEvent[] = [];
  const at = (e: Omit<PCAEvent, "lambda" | "explained"> & Partial<PCAEvent>) =>
    events.push({ lambda: null, explained: null, ...e });

  at({ phase: "start", step: 0, line: null, v: null });

  const mean = mean2(points);
  let X: Vec2[] = points.map((p) => [p[0] - mean[0], p[1] - mean[1]] as Vec2);
  let scale: Vec2 = [1, 1];
  if (standardise) {
    const C0 = covariance(X);
    scale = [Math.sqrt(C0[0][0]), Math.sqrt(C0[1][1])];
    X = X.map(([x, y]) => [x / scale[0], y / scale[1]] as Vec2);
  }
  at({ phase: "centre", step: 0, line: PCA_LINE.centre, v: null });

  const C = covariance(X);
  const total = C[0][0] + C[1][1];
  const rayleigh = (v: Vec2) => dot(v, times(C, v));
  at({ phase: "covariance", step: 0, line: PCA_LINE.covariance, v: null });

  let v = unit(v0);
  const path: Vec2[] = [v];
  at({ phase: "init", step: 0, line: PCA_LINE.init, v, lambda: rayleigh(v), explained: rayleigh(v) / total });

  let converged = false;
  for (let i = 1; i <= maxIter; i++) {
    const w = unit(times(C, v));
    converged = 1 - Math.abs(dot(w, v)) < tol;
    v = w;
    path.push(v);
    at({ phase: "iterate", step: i, line: PCA_LINE.iterate, v, lambda: rayleigh(v), explained: rayleigh(v) / total });
    if (converged) break;
  }
  const steps = path.length - 1;
  at({
    phase: converged ? "converged" : "max-iter",
    step: steps,
    line: PCA_LINE.converged,
    v,
    lambda: rayleigh(v),
    explained: rayleigh(v) / total,
  });

  const scores = X.map((p) => dot(p, v));
  at({ phase: "project", step: steps, line: PCA_LINE.project, v, lambda: rayleigh(v), explained: rayleigh(v) / total });

  return { points, mean, scale, X, C, path, converged, scores, events };
}
