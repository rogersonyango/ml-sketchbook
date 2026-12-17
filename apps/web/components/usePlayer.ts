"use client";

import { useEffect, useRef, useState } from "react";

interface PlayerOptions {
  interval?: number;
  loop?: boolean;
  autoplay?: boolean;
  /**
   * Changes whenever the run itself changes (new η, new start, new preset).
   * The player then jumps to the end, so you see the whole new path at once,
   * unless `replayNext()` was called first, in which case it plays from 0.
   */
  runKey?: string;
}

/** Steps an index through `length` frames, like a video scrubber. */
export function usePlayer(length: number, { interval = 260, loop = false, autoplay = false, runKey }: PlayerOptions = {}) {
  const last = Math.max(0, length - 1);
  const [index, setIndex] = useState(autoplay ? 0 : last);
  const [playing, setPlaying] = useState(autoplay);
  const replay = useRef(false);
  const lastRef = useRef(last);
  lastRef.current = last;

  const mounted = useRef(false);
  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    if (runKey === undefined) return;
    if (replay.current) {
      replay.current = false;
      setIndex(0);
      setPlaying(true);
    } else {
      setPlaying(false);
      setIndex(lastRef.current);
    }
  }, [runKey]);

  // Keep the index valid when the run gets shorter (e.g. it now diverges sooner).
  useEffect(() => {
    setIndex((i) => Math.min(i, last));
  }, [last]);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setIndex((i) => {
        if (i < last) return i + 1;
        if (loop) return 0;
        setPlaying(false);
        return i;
      });
    }, interval);
    return () => window.clearInterval(id);
  }, [playing, last, loop, interval]);

  return {
    index,
    last,
    playing,
    play: () => {
      if (index >= last) setIndex(0);
      setPlaying(true);
    },
    pause: () => setPlaying(false),
    seek: (i: number) => {
      setPlaying(false);
      setIndex(Math.max(0, Math.min(last, i)));
    },
    showAll: () => {
      setPlaying(false);
      setIndex(last);
    },
    restart: () => {
      setIndex(0);
      setPlaying(true);
    },
    /** Play the next run from the start instead of jumping to its end. */
    replayNext: () => {
      replay.current = true;
    },
  };
}
