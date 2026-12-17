import type { Vec2 } from "./vec";

/** A function we want to minimise, plus its gradient. */
export interface Objective {
  /** Short id, used in URLs and fixtures. */
  id: string;
  /** Human-readable formula, e.g. "x² + 8y²". */
  label: string;
  f: (theta: Vec2) => number;
  grad: (theta: Vec2) => Vec2;
  /** The minimiser, when it is known in closed form. */
  minimum: Vec2;
}

/**
 * f(x, y) = a·x² + b·y²
 *
 * A bowl that is steeper in y than in x when b > a. The ratio b / a is the
 * "condition number": the bigger it is, the narrower the valley and the more
 * a fixed step zig-zags. Gradient descent diverges once η > 1 / max(a, b).
 */
export function quadratic(a: number, b: number): Objective {
  return {
    id: `quadratic-${a}-${b}`,
    label: `${a === 1 ? "" : a}x² + ${b === 1 ? "" : b}y²`,
    f: ([x, y]) => a * x * x + b * y * y,
    grad: ([x, y]) => [2 * a * x, 2 * b * y],
    minimum: [0, 0],
  };
}

/** The objective Sketch 01 opens with: a valley eight times steeper across than along. */
export const narrowValley = quadratic(1, 8);

/** A harder version for the "narrower valley" preset. */
export const narrowerValley = quadratic(1, 20);
