import type { Vec2 } from "./vec";

export interface Objective {
  id: string;
  label: string;
  f: (theta: Vec2) => number;
  grad: (theta: Vec2) => Vec2;
  minimum: Vec2;
}

// Gradient descent diverges here once η > 1 / max(a, b).
export function quadratic(a: number, b: number): Objective {
  return {
    id: `quadratic-${a}-${b}`,
    label: `${a === 1 ? "" : a}x² + ${b === 1 ? "" : b}y²`,
    f: ([x, y]) => a * x * x + b * y * y,
    grad: ([x, y]) => [2 * a * x, 2 * b * y],
    minimum: [0, 0],
  };
}

export const narrowValley = quadratic(1, 8);

export const narrowerValley = quadratic(1, 20);
