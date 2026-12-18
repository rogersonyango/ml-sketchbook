import { describe, expect, it } from "vitest";
import fixtures from "../../../fixtures/kmeans.json";
import {
  KMEANS_LINE,
  KMEANS_LISTING,
  datasets,
  inertia,
  kmeansEvents,
  kmeansStarts,
  nearest,
  randomInit,
  type Vec2,
} from "../src";

describe("k-means pieces", () => {
  it("assigns ties to the lowest index", () => {
    expect(nearest([0, 0], [[1, 0], [-1, 0]])).toBe(0);
  });

  it("keeps an empty cluster's centroid where it was", () => {
    const points: Vec2[] = [[0, 0], [0, 1]];
    const events = kmeansEvents(points, [[0, 0.5], [50, 50]]);
    const last = events[events.length - 1];
    expect(last.phase).toBe("converged");
    expect(last.centroids[1]).toEqual([50, 50]);
  });

  it("never increases inertia from one half-step to the next", () => {
    for (const { dataset, init } of Object.values(kmeansStarts)) {
      const values = kmeansEvents(datasets[dataset], init)
        .map((e) => e.inertia)
        .filter((v): v is number => v !== null);
      for (let i = 1; i < values.length; i++) expect(values[i]).toBeLessThanOrEqual(values[i - 1] + 1e-9);
    }
  });

  it("emits start, then assign/update pairs, and ends converged", () => {
    const events = kmeansEvents(datasets.threeBlobs, kmeansStarts["good-start"].init);
    expect(events[0].phase).toBe("start");
    expect(events[events.length - 1].phase).toBe("converged");
    const middle = events.slice(1, -2).map((e) => e.phase);
    middle.forEach((p, i) => expect(p).toBe(i % 2 === 0 ? "assign" : "update"));
  });

  it("random starts are repeatable and use distinct points", () => {
    const a = randomInit(datasets.threeBlobs, 4, 42);
    expect(randomInit(datasets.threeBlobs, 4, 42)).toEqual(a);
    expect(new Set(a.map((c) => c.join())).size).toBe(4);
  });

  it("keeps the listing narrow enough for the sidebar", () => {
    for (const line of KMEANS_LISTING) expect(line.length).toBeLessThanOrEqual(38);
  });

  it("points each phase at the right line of the listing", () => {
    expect(KMEANS_LISTING[KMEANS_LINE.assign - 1]).toContain("nearest");
    expect(KMEANS_LISTING[KMEANS_LINE.update - 1]).toContain("mean");
    expect(KMEANS_LISTING[KMEANS_LINE.converged - 1]).toContain("same");
  });
});

/**
 * The NumPy notebook (notebooks/02_kmeans.ipynb) writes these runs. Replay
 * each in TypeScript and check every pass: same labels, same centroids.
 */
describe("k-means parity with the NumPy notebook", () => {
  for (const c of fixtures.cases) {
    it(`${c.name}: k = ${c.k} on ${c.dataset}, ${c.passes.length} passes`, () => {
      const points = fixtures.datasets[c.dataset as keyof typeof fixtures.datasets] as unknown as Vec2[];
      const events = kmeansEvents(points, c.init as unknown as Vec2[]);
      const assigns = events.filter((e) => e.phase === "assign");
      expect(assigns.length).toBe(c.passes.length);

      assigns.forEach((e, i) => {
        expect(e.labels).toEqual(c.passes[i].labels);
        e.centroids.forEach(([x, y], j) => {
          const [px, py] = c.passes[i].centroids[j];
          expect(Math.abs(x - px)).toBeLessThan(1e-12);
          expect(Math.abs(y - py)).toBeLessThan(1e-12);
        });
      });

      const last = events[events.length - 1];
      expect(last.phase).toBe("converged");
      expect(inertia(points, last.centroids, last.labels!)).toBeCloseTo(c.inertia, 9);
    });
  }
});
