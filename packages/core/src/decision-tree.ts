import type { Vec2 } from "./vec";

/**
 * The listing shown next to the figure. Each node the tree visits points at
 * the line that decided its fate, so the page can light it up.
 */
export const TREE_LISTING = [
  "function grow(node, depth) {",
  "  if (pure(node) || depth == max)",
  "    return leaf(majority(node))",
  "  s = bestSplit(node)  // min Gini",
  "  if (!s) return leaf(majority(node))",
  "  left  = grow(below(s), depth + 1)",
  "  right = grow(above(s), depth + 1)",
  "  return split(s, left, right)",
  "}",
] as const;

/** 1-based line numbers into TREE_LISTING. */
export const TREE_LINE = { leaf: 3, split: 4, noGain: 5 } as const;

/** Points and their class (0 or 1). */
export interface Labelled {
  X: Vec2[];
  y: number[];
}

/** An axis-aligned rectangle of the plane: the region a node is responsible for. */
export interface Box {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}

export type NodeReason = "pure" | "max-depth" | "no-gain" | "split";

export interface TreeNode {
  id: number;
  depth: number;
  parent: number | null;
  box: Box;
  /** Indices into the training data that reach this node. */
  indices: number[];
  counts: [number, number];
  prediction: 0 | 1;
  status: "pending" | "split" | "leaf";
  reason?: NodeReason;
  /** Points with X[feature] < threshold go left. */
  split?: { feature: 0 | 1; threshold: number; score: number };
  children?: [number, number];
}

export type TreePhase = "start" | "split" | "leaf" | "done";

export interface TreeEvent {
  phase: TreePhase;
  /** The node this event decided. */
  nodeId: number | null;
  line: number | null;
  /** The whole tree as it stands after this event. */
  nodes: TreeNode[];
}

export interface TreeRun {
  nodes: TreeNode[];
  events: TreeEvent[];
}

/** The region the figures draw: x ∈ [0, 10], y ∈ [0, 6]. */
export const TREE_BOX: Box = { x0: 0, x1: 10, y0: 0, y1: 6 };

/** 1 − Σ p², written exactly as the notebook writes it so results match to the last bit. */
export function gini(c0: number, c1: number, n: number): number {
  const p0 = c0 / n;
  const p1 = c1 / n;
  return 1 - (p0 * p0 + p1 * p1);
}

/**
 * The purest single question for these points, or null if no question beats
 * not splitting. Features in order (x, then y), thresholds left to right,
 * strictly-better wins: ties go to the first candidate, as in the notebook.
 */
export function bestSplit(X: readonly Vec2[], y: readonly number[], indices: readonly number[]) {
  const n = indices.length;
  const total = [0, 0];
  for (const i of indices) total[y[i]]++;
  let bestScore = gini(total[0], total[1], n);
  let best: { feature: 0 | 1; threshold: number; score: number } | null = null;

  for (const feature of [0, 1] as const) {
    // Array.prototype.sort is stable, matching NumPy's argsort(kind="stable").
    const order = [...indices].sort((a, b) => X[a][feature] - X[b][feature]);
    const left = [0, 0];
    for (let k = 0; k < n - 1; k++) {
      left[y[order[k]]]++;
      const here = X[order[k]][feature];
      const next = X[order[k + 1]][feature];
      if (here === next) continue;
      const nLeft = k + 1;
      const nRight = n - k - 1;
      const right = [total[0] - left[0], total[1] - left[1]];
      const score = (nLeft / n) * gini(left[0], left[1], nLeft) + (nRight / n) * gini(right[0], right[1], nRight);
      if (score < bestScore) {
        bestScore = score;
        best = { feature, threshold: (here + next) / 2, score };
      }
    }
  }
  return best;
}

const snapshot = (nodes: TreeNode[]) => nodes.map((n) => ({ ...n }));

/**
 * Grow a CART classification tree, visiting nodes in the same order as the
 * recursive listing (depth first, left before right). Every visit becomes an
 * event the figure can step through.
 */
export function growTree(data: Labelled, maxDepth: number): TreeRun {
  const { X, y } = data;
  const nodes: TreeNode[] = [];
  const events: TreeEvent[] = [];

  const make = (depth: number, parent: number | null, box: Box, indices: number[]): TreeNode => {
    const counts: [number, number] = [0, 0];
    for (const i of indices) counts[y[i] as 0 | 1]++;
    const node: TreeNode = {
      id: nodes.length,
      depth,
      parent,
      box,
      indices,
      counts,
      prediction: counts[1] > counts[0] ? 1 : 0,
      status: "pending",
    };
    nodes.push(node);
    return node;
  };

  const root = make(0, null, TREE_BOX, X.map((_, i) => i));
  events.push({ phase: "start", nodeId: null, line: null, nodes: snapshot(nodes) });

  const grow = (node: TreeNode) => {
    const [c0, c1] = node.counts;
    if (Math.min(c0, c1) === 0 || node.depth === maxDepth) {
      node.status = "leaf";
      node.reason = Math.min(c0, c1) === 0 ? "pure" : "max-depth";
      events.push({ phase: "leaf", nodeId: node.id, line: TREE_LINE.leaf, nodes: snapshot(nodes) });
      return;
    }
    const s = bestSplit(X, y, node.indices);
    if (!s) {
      node.status = "leaf";
      node.reason = "no-gain";
      events.push({ phase: "leaf", nodeId: node.id, line: TREE_LINE.noGain, nodes: snapshot(nodes) });
      return;
    }
    node.status = "split";
    node.reason = "split";
    node.split = s;
    const { box } = node;
    const below = node.indices.filter((i) => X[i][s.feature] < s.threshold);
    const above = node.indices.filter((i) => X[i][s.feature] >= s.threshold);
    const leftBox = s.feature === 0 ? { ...box, x1: s.threshold } : { ...box, y1: s.threshold };
    const rightBox = s.feature === 0 ? { ...box, x0: s.threshold } : { ...box, y0: s.threshold };
    const left = make(node.depth + 1, node.id, leftBox, below);
    const right = make(node.depth + 1, node.id, rightBox, above);
    node.children = [left.id, right.id];
    events.push({ phase: "split", nodeId: node.id, line: TREE_LINE.split, nodes: snapshot(nodes) });
    grow(left);
    grow(right);
  };

  grow(root);
  events.push({ phase: "done", nodeId: null, line: null, nodes: snapshot(nodes) });
  return { nodes, events };
}

/** Walk a (possibly partly grown) tree. A pending node predicts its majority class. */
export function predict(nodes: readonly TreeNode[], p: Vec2): 0 | 1 {
  let node = nodes[0];
  while (node.status === "split" && node.split && node.children) {
    node = nodes[p[node.split.feature] < node.split.threshold ? node.children[0] : node.children[1]];
  }
  return node.prediction;
}

export function accuracy(nodes: readonly TreeNode[], data: Labelled): number {
  if (data.X.length === 0) return 0;
  let right = 0;
  data.X.forEach((p, i) => {
    if (predict(nodes, p) === data.y[i]) right++;
  });
  return right / data.X.length;
}

/** The regions the tree's leaves (or still-pending nodes) cover. */
export function frontier(nodes: readonly TreeNode[]): TreeNode[] {
  return nodes.filter((n) => n.status !== "split");
}
