"use client";

import { useEffect, useRef } from "react";
import { authClient } from "@/lib/auth-client";
import { onProgressChange, progress, readProgress } from "@/lib/progress";
import { mergeProgress, parseProgress, type Progress } from "@/lib/progress-model";

async function postMerge(p: Progress): Promise<Progress | null> {
  const res = await fetch("/api/progress", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(p),
  });
  return res.ok ? parseProgress(await res.json()) : null;
}

const same = (a: Progress, b: Progress) => JSON.stringify(a.sketches) === JSON.stringify(b.sketches);

/**
 * While someone is signed in: on page load, merge this browser's progress with their account's
 * (so nothing done before signing in is lost), then copy each change to the account as it happens.
 * Renders nothing.
 */
export function ProgressSync() {
  const { data } = authClient.useSession();
  const userId = data?.user.id;
  const synced = useRef<string | null>(null);

  useEffect(() => {
    if (!userId) return;
    let ready = false;
    let cancelled = false;

    const stop = onProgressChange((change) => {
      if (!ready || change.kind === "replaced") return;
      if (change.kind === "reset") {
        void fetch("/api/progress", { method: "DELETE", keepalive: true });
      } else {
        void fetch(`/api/progress/${change.slug}`, {
          method: "PUT",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(change.record),
          keepalive: true,
        });
      }
    });

    (async () => {
      if (synced.current === userId) {
        ready = true;
        return;
      }
      const merged = await postMerge(readProgress()).catch(() => null);
      if (cancelled || !merged) return;
      // Anything that changed while the request was in flight is merged in too.
      const latest = mergeProgress(merged, readProgress());
      progress.replaceLocal(latest);
      if (!same(latest, merged)) await postMerge(latest).catch(() => null);
      synced.current = userId;
      ready = true;
    })();

    return () => {
      cancelled = true;
      stop();
    };
  }, [userId]);

  return null;
}
