import { describe, expect, it } from "vitest";
import {
  DESCEND_LISTING,
  LINE,
  descentEvents,
  narrowValley,
  quadratic,
  trajectory,
  type Vec2,
} from "../src";

const start: Vec2 = [-2.5, 0.9];

describe("quadratic", () => {
  it("evaluates f and its gradient", () => {
    const q = quadratic(1, 8);
    expect(q.f([1, 1])).toBe(9);
    expect(q.grad([1, 1])).toEqual([2, 16]);
    expect(q.label).toBe("x² + 8y²");
  });
});

describe("descend", () => {
  it("matches the closed form for a quadratic", () => {
    // For f = a·x² + b·y², each update multiplies x by (1 − 2aη) and y by (1 − 2bη).
    const eta = 0.1;
    const path = trajectory(narrowValley, start, { eta, steps: 12 });
    path.forEach(([x, y], t) => {
      expect(x).toBeCloseTo(start[0] * (1 - 2 * eta) ** t, 12);
      expect(y).toBeCloseTo(start[1] * (1 - 16 * eta) ** t, 12);
    });
  });

  it("converges when η is below 1 / max(a, b)", () => {
    const path = trajectory(narrowValley, start, { eta: 0.1, steps: 200 });
    const last = path[path.length - 1];
    expect(Math.hypot(...last)).toBeLessThan(1e-9);
  });

  it("zig-zags across the valley when η is close to the limit", () => {
    const ys = trajectory(narrowValley, start, { eta: 0.1, steps: 6 }).map(([, y]) => y);
    for (let t = 1; t < ys.length; t++) expect(Math.sign(ys[t])).toBe(-Math.sign(ys[t - 1]));
  });

  it("diverges, and says so, when η is too big", () => {
    const events = descentEvents(narrowValley, start, { eta: 0.25, steps: 500, maxNorm: 1e3 });
    expect(events[events.length - 1].phase).toBe("diverged");
  });

  it("emits start, then a grad and an update event per step", () => {
    const events = descentEvents(narrowValley, start, { eta: 0.1, steps: 3 });
    expect(events.map((e) => e.phase)).toEqual(["start", "grad", "update", "grad", "update", "grad", "update"]);
    expect(events.filter((e) => e.phase === "update").map((e) => e.t)).toEqual([1, 2, 3]);
  });

  it("points each event at the right line of the listing", () => {
    expect(DESCEND_LISTING[LINE.grad - 1]).toContain("grad(θ)");
    expect(DESCEND_LISTING[LINE.update - 1]).toContain("θ - η * g");
  });
});
