"use client";

import { useEffect, useRef, useState } from "react";

interface PlayerOptions {
  interval?: number;
  loop?: boolean;
  autoplay?: boolean;
  // When this changes, the player jumps to the end, unless replayNext() was called first.
  runKey?: string;
}

export function usePlayer(length: number, { interval = 260, loop = false, autoplay = false, runKey }: PlayerOptions = {}) {
  const last = Math.max(0, length - 1);
  const [position, setIndex] = useState(autoplay ? 0 : last);
  // The run can get shorter while it plays (e.g. it now diverges sooner).
  const index = Math.min(position, last);
  const [playing, setPlaying] = useState(autoplay);
  const replay = useRef(false);
  const lastRef = useRef(last);
  useEffect(() => {
    lastRef.current = last;
  }, [last]);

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
    replayNext: () => {
      replay.current = true;
    },
  };
}
