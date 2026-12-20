import { describe, expect, it } from "vitest";
import fixtures from "../../../fixtures/attention.json";
import { ATTENTION_LINE, ATTENTION_LISTING, attention, attentionStarts, softmaxRow, type Vec2 } from "../src";

const base = attentionStarts["default"];
const opts = { degrees: base.degrees, scale: base.scale, causal: false, positions: false };

describe("attention pieces", () => {
  it("softmax rows sum to 1 and survive huge scores", () => {
    const w = softmaxRow([1000, 999, -Infinity]);
    expect(w.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 12);
    expect(w[2]).toBe(0);
    expect(w.every(Number.isFinite)).toBe(true);
  });

  it("every row of weights sums to 1", () => {
    for (const row of attention(base.embeddings, opts).A) expect(row.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 12);
  });

  it("the causal mask hides every later word", () => {
    const { A } = attention(base.embeddings, { ...opts, causal: true });
    A.forEach((row, i) => row.forEach((w, j) => j > i && expect(w).toBe(0)));
    expect(A[0][0]).toBe(1);
  });

  it("without positions, shuffling the words only shuffles the outputs", () => {
    const perm = [5, 2, 0, 4, 1, 3];
    const O = attention(base.embeddings, opts).O;
    const shuffled = attention(perm.map((i) => base.embeddings[i]), opts).O;
    perm.forEach((p, i) => {
      expect(shuffled[i][0]).toBeCloseTo(O[p][0], 12);
      expect(shuffled[i][1]).toBeCloseTo(O[p][1], 12);
    });
  });

  it("with positions, the two copies of 'the' stop looking the same", () => {
    expect(attention(base.embeddings, opts).A[0]).toEqual(attention(base.embeddings, opts).A[4]);
    const { A } = attention(base.embeddings, { ...opts, positions: true });
    expect(A[0]).not.toEqual(A[4]);
  });

  it("a bigger W_q makes the softmax sharper", () => {
    const soft = attention(base.embeddings, opts).A.map((r) => Math.max(...r));
    const sharp = attention(base.embeddings, { ...opts, scale: 4 }).A.map((r) => Math.max(...r));
    sharp.forEach((m, i) => expect(m).toBeGreaterThanOrEqual(soft[i]));
  });

  it("only includes the mask step when the mask is on", () => {
    expect(attention(base.embeddings, opts).events.map((e) => e.phase)).toEqual(["start", "scores", "softmax", "output"]);
    expect(attention(base.embeddings, { ...opts, causal: true }).events.map((e) => e.phase)).toContain("mask");
  });

  it("points each stage at the right line of the listing", () => {
    expect(ATTENTION_LISTING[ATTENTION_LINE.scores - 1]).toContain("Q Kᵀ");
    expect(ATTENTION_LISTING[ATTENTION_LINE.mask - 1]).toContain("mask");
    expect(ATTENTION_LISTING[ATTENTION_LINE.softmax - 1]).toContain("softmax");
    expect(ATTENTION_LISTING[ATTENTION_LINE.output - 1]).toContain("A V");
    for (const line of ATTENTION_LISTING) expect(line.length).toBeLessThanOrEqual(38);
  });
});

/**
 * The NumPy notebook (notebooks/05_attention.ipynb) writes every input and
 * intermediate result. Recompute each case here and compare scores, weights
 * and outputs entry by entry.
 */
describe("attention parity with the NumPy notebook", () => {
  const close = (a: number, b: number) => expect(Math.abs(a - b)).toBeLessThan(1e-12);
  for (const c of fixtures.cases) {
    it(c.name, () => {
      const run = attention(c.embeddings as unknown as Vec2[], { degrees: c.degrees, scale: c.scale, causal: c.causal, positions: c.positions });
      run.X.forEach((x, i) => x.forEach((v, k) => close(v, c.X[i][k])));
      run.S.forEach((row, i) =>
        row.forEach((s, j) => {
          const ref = c.S[i][j];
          if (ref === null) expect(s).toBe(-Infinity);
          else close(s, ref);
        }),
      );
      run.A.forEach((row, i) => row.forEach((w, j) => close(w, c.A[i][j])));
      run.O.forEach((o, i) => o.forEach((v, k) => close(v, c.O[i][k])));
    });
  }
});
