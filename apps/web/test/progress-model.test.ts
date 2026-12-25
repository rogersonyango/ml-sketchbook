import { describe, expect, it } from "vitest";
import { emptyProgress, mergeProgress, parseProgress, parseSketchProgress, type Progress } from "@/lib/progress-model";

const p = (sketches: Progress["sketches"]): Progress => ({ v: 1, sketches });

describe("mergeProgress", () => {
  it("keeps sketches that only one side has", () => {
    const m = mergeProgress(p({ pca: { visitedAt: 10 } }), p({ attention: { visitedAt: 20 } }));
    expect(Object.keys(m.sketches).sort()).toEqual(["attention", "pca"]);
    expect(m.last).toBe("attention");
  });

  it("takes the latest visit and the tab that went with it", () => {
    const m = mergeProgress(p({ pca: { visitedAt: 10, tab: "maths" } }), p({ pca: { visitedAt: 30, tab: "quiz" } }));
    expect(m.sketches.pca).toEqual({ visitedAt: 30, tab: "quiz" });
  });

  it("keeps the best quiz score and the earliest done time", () => {
    const m = mergeProgress(
      p({ "k-means": { visitedAt: 5, quiz: { correct: 3, total: 3 }, doneAt: 50 } }),
      p({ "k-means": { visitedAt: 9, quiz: { correct: 1, total: 3 }, doneAt: 40 } }),
    );
    expect(m.sketches["k-means"].quiz).toEqual({ correct: 3, total: 3 });
    expect(m.sketches["k-means"].doneAt).toBe(40);
  });

  it("counts a sketch as done if either side has it", () => {
    const m = mergeProgress(p({ pca: { visitedAt: 99 } }), p({ pca: { visitedAt: 1, doneAt: 2 } }));
    expect(m.sketches.pca.doneAt).toBe(2);
  });

  it("is the same whichever way round", () => {
    const a = p({ pca: { visitedAt: 10, tab: "code", quiz: { correct: 2, total: 3 } }, attention: { visitedAt: 4 } });
    const b = p({ pca: { visitedAt: 20, doneAt: 21 }, "decision-trees": { visitedAt: 7, tab: "intuition" } });
    expect(mergeProgress(a, b)).toEqual(mergeProgress(b, a));
  });

  it("merging with nothing changes nothing", () => {
    const a = p({ pca: { visitedAt: 10, tab: "code" } });
    expect(mergeProgress(a, emptyProgress).sketches).toEqual(a.sketches);
  });
});

describe("parsing untrusted progress", () => {
  it("accepts a valid record", () => {
    expect(parseSketchProgress({ visitedAt: 1, tab: "maths", quiz: { correct: 2, total: 3 }, doneAt: 3 })).toEqual({
      visitedAt: 1,
      tab: "maths",
      quiz: { correct: 2, total: 3 },
      doneAt: 3,
    });
  });

  it("rejects bad values", () => {
    expect(parseSketchProgress({ visitedAt: -1 })).toBeNull();
    expect(parseSketchProgress({ visitedAt: 1, tab: "secrets" })).toBeNull();
    expect(parseSketchProgress({ visitedAt: 1, quiz: { correct: 4, total: 3 } })).toBeNull();
    expect(parseSketchProgress({ visitedAt: 1, doneAt: "yesterday" })).toBeNull();
    expect(parseSketchProgress("nope")).toBeNull();
  });

  it("drops unknown sketches and bad entries, keeps the rest", () => {
    const parsed = parseProgress({ v: 1, sketches: { pca: { visitedAt: 5 }, "not-a-sketch": { visitedAt: 6 }, attention: { visitedAt: "x" } } });
    expect(parsed).toEqual({ v: 1, sketches: { pca: { visitedAt: 5 } }, last: "pca" });
  });

  it("rejects the wrong version", () => {
    expect(parseProgress({ v: 2, sketches: {} })).toBeNull();
  });
});
