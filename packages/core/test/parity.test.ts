import { describe, expect, it } from "vitest";
import fixtures from "../../../fixtures/gradient_descent.json";
import { quadratic, trajectory, type Vec2 } from "../src";

/**
 * The NumPy notebook (notebooks/01_gradient_descent.ipynb) writes these runs.
 * Here we make the same runs in TypeScript and check every point, so the
 * figure on the website and the notebook can't drift apart.
 */
describe("parity with the NumPy notebook", () => {
  for (const c of fixtures.cases) {
    it(`${c.name}: η = ${c.eta}, ${c.steps} steps on ${quadratic(c.a, c.b).label}`, () => {
      const ts = trajectory(quadratic(c.a, c.b), c.theta0 as unknown as Vec2, { eta: c.eta, steps: c.steps });
      expect(ts.length).toBe(c.path.length);
      ts.forEach(([x, y], i) => {
        const [px, py] = c.path[i];
        expect(Math.abs(x - px)).toBeLessThanOrEqual(1e-12 * Math.max(1, Math.abs(px)));
        expect(Math.abs(y - py)).toBeLessThanOrEqual(1e-12 * Math.max(1, Math.abs(py)));
      });
    });
  }
});
