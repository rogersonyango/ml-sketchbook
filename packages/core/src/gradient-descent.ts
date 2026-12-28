import type { Objective } from "./objectives";
import { isFiniteVec, norm, scale, sub, type Vec2 } from "./vec";

export const DESCEND_LISTING = [
  "function* descend(f, θ, η, steps) {",
  "  for (let t = 0; t < steps; t++) {",
  "    const g = f.grad(θ)",
  "    θ = θ - η * g",
  "    yield θ",
  "  }",
  "}",
] as const;

export const LINE = { grad: 3, update: 4 } as const;

export type DescentPhase = "start" | "grad" | "update" | "diverged";

export interface DescentEvent {
  t: number;
  phase: DescentPhase;
  theta: Vec2;
  g: Vec2 | null;
  loss: number;
  line: number | null;
}

export interface DescentOptions {
  eta: number;
  steps: number;
  maxNorm?: number;
}

// Each update yields twice: after the gradient, and after the step.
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

export function descentEvents(objective: Objective, theta0: Vec2, options: DescentOptions): DescentEvent[] {
  return Array.from(descend(objective, theta0, options));
}

export function trajectory(objective: Objective, theta0: Vec2, options: DescentOptions): Vec2[] {
  const path: Vec2[] = [theta0];
  for (const e of descend(objective, theta0, options)) {
    if (e.phase === "update" || e.phase === "diverged") path.push(e.theta);
  }
  return path;
}
