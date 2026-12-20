import { describe, expect, it } from "vitest";
import fixtures from "../../../fixtures/decision_tree.json";
import {
  TREE_LINE,
  TREE_LISTING,
  accuracy,
  bestSplit,
  frontier,
  gini,
  growTree,
  predict,
  treeDatasets,
  type Labelled,
  type Vec2,
} from "../src";

describe("decision tree pieces", () => {
  it("scores purity with Gini", () => {
    expect(gini(5, 0, 5)).toBe(0);
    expect(gini(5, 5, 10)).toBe(0.5);
  });

  it("finds the obvious split", () => {
    const X: Vec2[] = [[1, 1], [2, 1], [3, 1], [7, 1], [8, 1], [9, 1]];
    const y = [0, 0, 0, 1, 1, 1];
    expect(bestSplit(X, y, [0, 1, 2, 3, 4, 5])).toEqual({ feature: 0, threshold: 5, score: 0 });
  });

  it("refuses to split when no question helps", () => {
    const X: Vec2[] = [[1, 1], [1, 1], [1, 1], [1, 1]];
    expect(bestSplit(X, [0, 1, 0, 1], [0, 1, 2, 3])).toBeNull();
  });

  it("with no depth limit, fits the training data perfectly", () => {
    const { train } = treeDatasets.regions;
    expect(accuracy(growTree(train, 30).nodes, train)).toBe(1);
  });

  it("leaves tile the whole plane without overlapping", () => {
    const { nodes } = growTree(treeDatasets.regions.train, 4);
    const area = frontier(nodes).reduce((sum, n) => sum + (n.box.x1 - n.box.x0) * (n.box.y1 - n.box.y0), 0);
    expect(area).toBeCloseTo(60, 9);
  });

  it("emits start, one event per node, then done", () => {
    const { nodes, events } = growTree(treeDatasets.regions.train, 3);
    expect(events[0].phase).toBe("start");
    expect(events.at(-1)!.phase).toBe("done");
    expect(events.length).toBe(nodes.length + 2);
    expect(events.at(-1)!.nodes.every((n) => n.status !== "pending")).toBe(true);
  });

  it("a partly grown tree still predicts (pending nodes use their majority)", () => {
    const { events } = growTree(treeDatasets.regions.train, 3);
    const early = events[1].nodes;
    expect([0, 1]).toContain(predict(early, [5, 3]));
  });

  it("points each decision at the right line of the listing", () => {
    expect(TREE_LISTING[TREE_LINE.leaf - 1]).toContain("leaf");
    expect(TREE_LISTING[TREE_LINE.split - 1]).toContain("bestSplit");
    expect(TREE_LISTING[TREE_LINE.noGain - 1]).toContain("!s");
    for (const line of TREE_LISTING) expect(line.length).toBeLessThanOrEqual(38);
  });
});

/**
 * The NumPy notebook (notebooks/04_decision_trees.ipynb) logs every node it
 * visits. Grow the same trees here and check them node by node: same depth,
 * same class counts, same decision, same split to the last bit.
 */
describe("decision tree parity with the NumPy notebook", () => {
  for (const c of fixtures.cases) {
    it(`${c.name}: ${c.nodes.length} nodes, max depth ${c.max_depth}`, () => {
      const data = fixtures.datasets[c.dataset as keyof typeof fixtures.datasets];
      const train = data.train as unknown as Labelled;
      const test = data.test as unknown as Labelled;
      const { nodes, events } = growTree(train, c.max_depth);

      // Our nodes are numbered in creation order; the notebook logs in visit order.
      const visited = events.filter((e) => e.nodeId !== null).map((e) => nodes[e.nodeId!]);
      expect(visited.length).toBe(c.nodes.length);
      visited.forEach((node, i) => {
        const ref = c.nodes[i] as { depth: number; counts: number[]; reason: string; split?: number[] };
        expect(node.depth).toBe(ref.depth);
        expect(node.counts).toEqual(ref.counts);
        expect(node.reason).toBe(ref.reason);
        if (ref.split) {
          expect(node.split!.feature).toBe(ref.split[0]);
          expect(node.split!.threshold).toBe(ref.split[1]);
        }
      });

      expect(accuracy(nodes, train)).toBe(c.train_accuracy);
      expect(accuracy(nodes, test)).toBe(c.test_accuracy);
    });
  }
});
