import type { Vec2 } from "./vec";

export const KMEANS_LISTING = [
  "function* kmeans(points, centres) {",
  "  while (true) {",
  "    labels = nearest(points, centres)",
  "    next = means(points, labels)",
  "    if (same(next, centres)) break",
  "    centres = next",
  "    yield { labels, centres }",
  "  }",
  "}",
] as const;

export const KMEANS_LINE = { assign: 3, update: 4, converged: 5 } as const;

export type KMeansPhase = "start" | "assign" | "update" | "converged" | "max-iter";

export interface KMeansEvent {
  pass: number;
  phase: KMeansPhase;
  centroids: Vec2[];
  labels: number[] | null;
  previous: Vec2[] | null;
  inertia: number | null;
  changed: number;
  line: number | null;
}

const dist2 = (a: Vec2, b: Vec2) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;

// Ties go to the lowest index, like NumPy's argmin.
export function nearest(p: Vec2, centroids: readonly Vec2[]): number {
  let best = 0;
  let bestD = Infinity;
  centroids.forEach((c, j) => {
    const d = dist2(p, c);
    if (d < bestD) {
      bestD = d;
      best = j;
    }
  });
  return best;
}

export function inertia(points: readonly Vec2[], centroids: readonly Vec2[], labels: readonly number[]): number {
  return points.reduce((sum, p, i) => sum + dist2(p, centroids[labels[i]]), 0);
}

// An empty cluster keeps its old centroid instead of dividing by zero.
function updateCentroids(points: readonly Vec2[], labels: readonly number[], centroids: readonly Vec2[]): Vec2[] {
  const sums = centroids.map(() => [0, 0, 0]);
  points.forEach((p, i) => {
    const s = sums[labels[i]];
    s[0] += p[0];
    s[1] += p[1];
    s[2] += 1;
  });
  return sums.map(([x, y, n], j) => (n === 0 ? centroids[j] : ([x / n, y / n] as Vec2)));
}

const sameCentroids = (a: readonly Vec2[], b: readonly Vec2[]) =>
  a.every((c, j) => c[0] === b[j][0] && c[1] === b[j][1]);

export function* kmeans(
  points: readonly Vec2[],
  init: readonly Vec2[],
  { maxIter = 50 }: { maxIter?: number } = {},
): Generator<KMeansEvent> {
  let centroids: Vec2[] = init.map((c) => [c[0], c[1]] as Vec2);
  let labels: number[] | null = null;
  yield { pass: 0, phase: "start", centroids, labels, previous: null, inertia: null, changed: 0, line: null };

  for (let pass = 1; pass <= maxIter; pass++) {
    const next = points.map((p) => nearest(p, centroids));
    const changed = labels ? next.filter((l, i) => l !== labels![i]).length : points.length;
    labels = next;
    yield { pass, phase: "assign", centroids, labels, previous: null, inertia: inertia(points, centroids, labels), changed, line: KMEANS_LINE.assign };

    const moved = updateCentroids(points, labels, centroids);
    if (sameCentroids(moved, centroids)) {
      yield { pass, phase: "converged", centroids, labels, previous: null, inertia: inertia(points, centroids, labels), changed: 0, line: KMEANS_LINE.converged };
      return;
    }
    const previous = centroids;
    centroids = moved;
    yield { pass, phase: "update", centroids, labels, previous, inertia: inertia(points, centroids, labels), changed: 0, line: KMEANS_LINE.update };
  }
  yield { pass: maxIter, phase: "max-iter", centroids, labels, previous: null, inertia: inertia(points, centroids, labels!), changed: 0, line: null };
}

export function kmeansEvents(points: readonly Vec2[], init: readonly Vec2[], options?: { maxIter?: number }): KMeansEvent[] {
  return Array.from(kmeans(points, init, options));
}

// mulberry32
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randomInit(points: readonly Vec2[], k: number, seed: number): Vec2[] {
  const rand = seededRandom(seed);
  const chosen = new Set<number>();
  while (chosen.size < Math.min(k, points.length)) chosen.add(Math.floor(rand() * points.length));
  return [...chosen].map((i) => [points[i][0], points[i][1]] as Vec2);
}
