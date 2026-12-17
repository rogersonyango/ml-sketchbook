import type { Objective } from "./objectives";
import { isFiniteVec, norm, scale, sub, type Vec2 } from "./vec";

/**
 * The listing shown next to the figure. Each event below points at the line
 * that produced it, so the page can highlight the code as the figure moves.
 * It is the same loop as `descend`, minus the bookkeeping.
 */
export const DESCEND_LISTING = [
  "function* descend(f, θ, η, steps) {",
  "  for (let t = 0; t < steps; t++) {",
  "    const g = f.grad(θ)",
  "    θ = θ - η * g",
  "    yield θ",
  "  }",
  "}",
] as const;

/** 1-based line numbers into DESCEND_LISTING. */
export const LINE = { grad: 3, update: 4 } as const;

export type DescentPhase = "start" | "grad" | "update" | "diverged";

export interface DescentEvent {
  /** Number of updates applied so far. */
  t: number;
  phase: DescentPhase;
  /** θ after this event. */
  theta: Vec2;
  /** The gradient used for the current step (null before the first one). */
  g: Vec2 | null;
  loss: number;
  /** Line in DESCEND_LISTING to highlight, or null. */
  line: number | null;
}

export interface DescentOptions {
  /** Learning rate η. */
  eta: number;
  /** Maximum number of updates. */
  steps: number;
  /** Stop and report divergence once ‖θ‖ grows past this. */
  maxNorm?: number;
}

/**
 * Gradient descent, written as a generator so every intermediate state can be
 * drawn. Each update yields twice: once after computing the gradient (line 3)
 * and once after taking the step (line 4).
 */
export function* descend(
  objective: Objective,
  theta0: Vec2,
  { eta, steps, maxNorm = 1e6 }: DescentOptions,
): Generator<DescentEvent> {
  let theta: Vec2 = theta0;
  yield { t: 0, phase: "start", theta, g: null, loss: objective.f(theta), line: null };

  for (let t = 0; t < steps; t++) {
    const g = objective.grad(theta);
    yield { t, phase: "grad", theta, g, loss: objective.f(theta), line: LINE.grad };

    theta = sub(theta, scale(eta, g));
    if (!isFiniteVec(theta) || norm(theta) > maxNorm) {
      yield { t: t + 1, phase: "diverged", theta, g, loss: Infinity, line: LINE.update };
      return;
    }
    yield { t: t + 1, phase: "update", theta, g, loss: objective.f(theta), line: LINE.update };
  }
}

/** Every event, as an array. Handy for scrubbing back and forth. */
export function descentEvents(objective: Objective, theta0: Vec2, options: DescentOptions): DescentEvent[] {
  return Array.from(descend(objective, theta0, options));
}

/** Just the path: θ₀, θ₁, … θ_T. This is what the parity tests compare with NumPy. */
export function trajectory(objective: Objective, theta0: Vec2, options: DescentOptions): Vec2[] {
  const path: Vec2[] = [theta0];
  for (const e of descend(objective, theta0, options)) {
    if (e.phase === "update" || e.phase === "diverged") path.push(e.theta);
  }
  return path;
}
