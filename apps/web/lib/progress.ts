"use client";

import { useSyncExternalStore } from "react";
import { mainPath } from "./paths";
import { emptyProgress, parseProgress, type Progress, type SketchProgress } from "./progress-model";
import { sketches } from "./site";

export type { Progress, SketchProgress } from "./progress-model";

/**
 * Progress is kept in this browser's localStorage, so the site works fully without an account.
 * When someone is signed in, ProgressSync copies every change to their account as well.
 */
const KEY = "ml-sketchbook:progress";
const EVENT = "ml-sketchbook:progress";

/** What changed, for anything listening (ProgressSync). */
export type ProgressChange =
  | { kind: "sketch"; slug: string; record: SketchProgress }
  | { kind: "reset" }
  /** Replaced wholesale from the account, or cleared on sign-out: nothing to send back. */
  | { kind: "replaced" };

let cachedRaw: string | null | undefined;
let cached: Progress = emptyProgress;

function readRaw(): string | null {
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function readProgress(): Progress {
  const raw = readRaw();
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    let parsed: Progress | null = null;
    try {
      parsed = raw ? parseProgress(JSON.parse(raw)) : null;
    } catch {
      // A corrupt record is treated as no progress.
    }
    cached = parsed ?? emptyProgress;
  }
  return cached;
}

function write(p: Progress, change: ProgressChange) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    // Storage can be full or blocked (private modes). Progress just won't persist.
  }
  window.dispatchEvent(new CustomEvent<ProgressChange>(EVENT, { detail: change }));
}

function update(slug: string, change: (s: SketchProgress) => SketchProgress, setLast = false) {
  const p = readProgress();
  const record = change(p.sketches[slug] ?? { visitedAt: Date.now() });
  write({ ...p, sketches: { ...p.sketches, [slug]: record }, last: setLast ? slug : p.last }, { kind: "sketch", slug, record });
}

export const progress = {
  visit: (slug: string) => update(slug, (s) => ({ ...s, visitedAt: Date.now() }), true),
  setTab: (slug: string, tab: string) => update(slug, (s) => ({ ...s, tab })),
  recordQuiz: (slug: string, correct: number, total: number) =>
    update(slug, (s) => {
      const best = s.quiz && s.quiz.correct >= correct ? s.quiz : { correct, total };
      return { ...s, quiz: best, doneAt: s.doneAt ?? Date.now() };
    }),
  setDone: (slug: string, done: boolean) =>
    update(slug, (s) => {
      const { doneAt: _ignored, ...rest } = s;
      return done ? { ...rest, doneAt: Date.now() } : rest;
    }),
  /** Clear everything (and, when signed in, the account's copy too). */
  reset: () => write(emptyProgress, { kind: "reset" }),
  /** Replace this browser's copy without sending anything to the account. */
  replaceLocal: (p: Progress) => write(p, { kind: "replaced" }),
};

/** Listen for changes made in this tab. */
export function onProgressChange(listener: (change: ProgressChange) => void) {
  const handler = (e: Event) => listener((e as CustomEvent<ProgressChange>).detail);
  window.addEventListener(EVENT, handler);
  return () => window.removeEventListener(EVENT, handler);
}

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
