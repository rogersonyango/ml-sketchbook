/**
 * The shape of progress, shared by the browser store and the server, plus the rules for merging
 * two copies of it (used when someone signs in with progress already in their browser).
 */
import { lessonTabs } from "./lesson-tabs";
import { sketches } from "./site";

export interface SketchProgress {
  /** When the lesson was last opened (ms since epoch). */
  visitedAt: number;
  /** The lesson tab open most recently. */
  tab?: string;
  /** Best quiz result. */
  quiz?: { correct: number; total: number };
  /** When it was marked as done. */
  doneAt?: number;
}

export interface Progress {
  v: 1;
  sketches: Record<string, SketchProgress>;
  /** The sketch opened most recently. */
  last?: string;
}

export const emptyProgress: Progress = { v: 1, sketches: {} };

const slugs = new Set(sketches.map((s) => s.slug));
const tabs = new Set<string>(lessonTabs.map((t) => t.id));

function mergeOne(a: SketchProgress | undefined, b: SketchProgress | undefined): SketchProgress {
  if (!a) return b!;
  if (!b) return a;
  const recent = b.visitedAt > a.visitedAt ? b : a;
  const quiz = !a.quiz ? b.quiz : !b.quiz ? a.quiz : b.quiz.correct > a.quiz.correct ? b.quiz : a.quiz;
  const doneAt = a.doneAt && b.doneAt ? Math.min(a.doneAt, b.doneAt) : (a.doneAt ?? b.doneAt);
  return {
    visitedAt: recent.visitedAt,
    ...(recent.tab ?? a.tab ?? b.tab ? { tab: recent.tab ?? a.tab ?? b.tab } : {}),
    ...(quiz ? { quiz } : {}),
    ...(doneAt ? { doneAt } : {}),
  };
}

/**
 * Combine two copies: for each sketch keep the latest visit (and its tab), the best quiz score,
 * and "done" if either copy has it. Nothing is ever lost by merging.
 */
export function mergeProgress(a: Progress, b: Progress): Progress {
  const out: Record<string, SketchProgress> = {};
  for (const slug of new Set([...Object.keys(a.sketches), ...Object.keys(b.sketches)])) {
    out[slug] = mergeOne(a.sketches[slug], b.sketches[slug]);
  }
  return { v: 1, sketches: out, last: lastVisited(out) };
}

export function lastVisited(map: Record<string, SketchProgress>): string | undefined {
  let best: string | undefined;
  for (const [slug, s] of Object.entries(map)) if (!best || s.visitedAt > map[best].visitedAt) best = slug;
  return best;
}

const MAX_TIME = 8.64e15;
const isTime = (x: unknown): x is number => typeof x === "number" && Number.isFinite(x) && x > 0 && x < MAX_TIME;
const isCount = (x: unknown): x is number => Number.isInteger(x) && (x as number) >= 0 && (x as number) <= 100;

/** Check one sketch's record from an untrusted source. Returns null if it isn't valid. */
export function parseSketchProgress(x: unknown): SketchProgress | null {
  if (!x || typeof x !== "object") return null;
  const r = x as Record<string, unknown>;
  if (!isTime(r.visitedAt)) return null;
  const out: SketchProgress = { visitedAt: r.visitedAt };
  if (r.tab !== undefined) {
    if (typeof r.tab !== "string" || !tabs.has(r.tab)) return null;
    out.tab = r.tab;
  }
  if (r.quiz !== undefined) {
    const q = r.quiz as Record<string, unknown> | null;
    if (!q || !isCount(q.correct) || !isCount(q.total) || q.correct > q.total) return null;
    out.quiz = { correct: q.correct, total: q.total };
  }
  if (r.doneAt !== undefined) {
    if (!isTime(r.doneAt)) return null;
    out.doneAt = r.doneAt;
  }
  return out;
}

/** Check a whole progress record from an untrusted source. Unknown sketches and bad entries are dropped. */
export function parseProgress(x: unknown): Progress | null {
  if (!x || typeof x !== "object") return null;
  const r = x as Record<string, unknown>;
  if (r.v !== 1 || !r.sketches || typeof r.sketches !== "object") return null;
  const out: Record<string, SketchProgress> = {};
  for (const [slug, value] of Object.entries(r.sketches as Record<string, unknown>)) {
    if (!slugs.has(slug)) continue;
    const s = parseSketchProgress(value);
    if (s) out[slug] = s;
  }
  return { v: 1, sketches: out, last: lastVisited(out) };
}

export function isKnownSketch(slug: string) {
  return slugs.has(slug);
}
