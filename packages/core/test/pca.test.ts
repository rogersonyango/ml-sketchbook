import { describe, expect, it } from "vitest";
import fixtures from "../../../fixtures/pca.json";
import { PCA_LINE, PCA_LISTING, covariance, direction, pca, pcaDatasets, pcaStarts, type Vec2 } from "../src";

const close = (a: number, b: number, tol = 1e-12) => expect(Math.abs(a - b)).toBeLessThan(tol);

describe("pca pieces", () => {
  it("computes the sample covariance of centred points", () => {
    const C = covariance([[1, 2], [-1, -2]]);
    expect(C).toEqual([[2, 4], [4, 8]]);
  });

  it("finds the long axis of a line of points, whatever the start", () => {
    const line: Vec2[] = [-2, -1, 0, 1, 2].map((t) => [t, 2 * t]);
    for (const angle of [0, 45, 100, 170]) {
      const run = pca(line, direction(angle));
      const v = run.path.at(-1)!;
      expect(run.converged).toBe(true);
      close(Math.abs(v[0] * 1 + v[1] * 2) / Math.sqrt(5), 1, 1e-9);
    }
  });

  it("explains all the variance when the data is a line", () => {
    const run = pca([[0, 0], [1, 1], [2, 2], [3, 3]], direction(10));
    close(run.events.at(-1)!.explained!, 1, 1e-9);
  });

  it("standardising gives each feature unit variance", () => {
    const run = pca(pcaDatasets.unscaled, direction(110), { standardise: true });
    close(run.C[0][0], 1);
    close(run.C[1][1], 1);
  });

  it("never lowers the variance captured as v turns", () => {
    for (const { dataset, startAngle, standardise } of Object.values(pcaStarts)) {
      const lambdas = pca(pcaDatasets[dataset], direction(startAngle), { standardise }).events
        .filter((e) => e.phase === "iterate" || e.phase === "init")
        .map((e) => e.lambda!);
      for (let i = 1; i < lambdas.length; i++) expect(lambdas[i]).toBeGreaterThanOrEqual(lambdas[i - 1] - 1e-12);
    }
  });

  it("points each phase at the right line of the listing", () => {
    expect(PCA_LISTING[PCA_LINE.centre - 1]).toContain("mean");
    expect(PCA_LISTING[PCA_LINE.covariance - 1]).toContain("Xᵀ X");
    expect(PCA_LISTING[PCA_LINE.iterate - 1]).toContain("C v");
    expect(PCA_LISTING[PCA_LINE.project - 1]).toContain("X · v");
    for (const line of PCA_LISTING) expect(line.length).toBeLessThanOrEqual(38);
  });
});

/**
 * The NumPy notebook (notebooks/03_pca.ipynb) writes these runs. Replay each
 * in TypeScript and check the covariance, every direction v takes, and the
 * final projection.
 */
describe("pca parity with the NumPy notebook", () => {
  for (const c of fixtures.cases) {
    it(`${c.name}: ${c.path.length - 1} steps${c.standardise ? ", standardised" : ""}`, () => {
      const points = fixtures.datasets[c.dataset as keyof typeof fixtures.datasets] as unknown as Vec2[];
      const run = pca(points, direction(c.start_angle), { standardise: c.standardise });

      run.C.forEach((row, i) => row.forEach((x, j) => close(x, c.covariance[i][j])));
      expect(run.converged).toBe(c.converged);
      expect(run.path.length).toBe(c.path.length);
      run.path.forEach(([x, y], i) => {
        close(x, c.path[i][0], 1e-10);
        close(y, c.path[i][1], 1e-10);
      });
      run.scores.forEach((s, i) => close(s, c.scores[i], 1e-10));
    });
  }
});
