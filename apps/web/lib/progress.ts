"use client";

import { useSyncExternalStore } from "react";
import { mainPath } from "./paths";
import { sketches } from "./site";

/**
 * Progress is kept in this browser's localStorage, so the site works fully without an account.
 * When accounts arrive, this is the record that gets merged into the account on sign-in.
 */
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

const KEY = "ml-sketchbook:progress";
const EVENT = "ml-sketchbook:progress";
const empty: Progress = { v: 1, sketches: {} };

let cachedRaw: string | null | undefined;
let cached: Progress = empty;

function readRaw(): string | null {
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

function parse(raw: string | null): Progress {
  if (!raw) return empty;
  try {
    const p = JSON.parse(raw) as Progress;
    if (p && p.v === 1 && typeof p.sketches === "object") return p;
  } catch {
    // Fall through: a corrupt record is treated as no progress.
  }
  return empty;
}

export function readProgress(): Progress {
  const raw = readRaw();
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cached = parse(raw);
  }
  return cached;
}

function write(p: Progress) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    // Storage can be full or blocked (private modes). Progress just won't persist.
  }
  window.dispatchEvent(new Event(EVENT));
}

function update(slug: string, change: (s: SketchProgress) => SketchProgress, setLast = false) {
  const p = readProgress();
  const current = p.sketches[slug] ?? { visitedAt: Date.now() };
  write({ ...p, sketches: { ...p.sketches, [slug]: change(current) }, last: setLast ? slug : p.last });
}

export const progress = {
  visit: (slug: string) => update(slug, (s) => ({ ...s, visitedAt: Date.now() }), true),
  setTab: (slug: string, tab: string) => update(slug, (s) => ({ ...s, tab })),
  recordQuiz: (slug: string, correct: number, total: number) =>
    update(slug, (s) => {
      const best = s.quiz && s.quiz.correct >= correct ? s.quiz : { correct, total };
      return { ...s, quiz: best, doneAt: s.doneAt ?? Date.now() };
    }),
  setDone: (slug: string, done: boolean) => update(slug, (s) => ({ ...s, doneAt: done ? Date.now() : undefined })),
  reset: () => write(empty),
};

function subscribe(onChange: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) onChange();
  };
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

/** Progress for this browser, or null while rendering on the server (and on the first client render). */
export function useProgress(): Progress | null {
  return useSyncExternalStore(subscribe, readProgress, () => null);
}

export function isDone(p: Progress | null, slug: string) {
  return Boolean(p?.sketches[slug]?.doneAt);
}

export function hasStarted(p: Progress | null) {
  return Boolean(p && Object.keys(p.sketches).length > 0);
}

/**
 * The sketch to suggest next: the last one opened if it isn't done,
 * otherwise the first unfinished stop on the Foundations path.
 */
export function upNext(p: Progress | null): string | undefined {
  if (!p) return undefined;
  if (p.last && !isDone(p, p.last) && sketches.some((s) => s.slug === p.last)) return p.last;
  return mainPath.stops.find((slug) => !isDone(p, slug));
}

export function doneCount(p: Progress | null, slugs: string[] = mainPath.stops) {
  return slugs.filter((s) => isDone(p, s)).length;
}
