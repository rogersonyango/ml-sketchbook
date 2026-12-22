"use client";

import { useEffect, useRef, useState } from "react";
import { progress } from "@/lib/progress";

export interface LessonPanel {
  id: string;
  label: string;
  content: React.ReactNode;
}

/**
 * Tabs under the sketch. Every panel is rendered on the server (so it's all indexable and works without JS);
 * the client just hides the inactive ones. The open tab is kept in the URL hash and in progress.
 */
export function LessonTabs({ slug, panels }: { slug: string; panels: LessonPanel[] }) {
  const [active, setActive] = useState(panels[0].id);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const fromHash = () => {
      const id = window.location.hash.slice(1);
      if (panels.some((p) => p.id === id)) setActive(id);
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [panels]);

  const select = (id: string, focus = false) => {
    setActive(id);
    progress.setTab(slug, id);
    window.history.replaceState(null, "", `#${id}`);
    if (focus) tabRefs.current[panels.findIndex((p) => p.id === id)]?.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent, i: number) => {
    let next = -1;
    if (e.key === "ArrowRight") next = (i + 1) % panels.length;
    else if (e.key === "ArrowLeft") next = (i - 1 + panels.length) % panels.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = panels.length - 1;
    if (next >= 0) {
      e.preventDefault();
      select(panels[next].id, true);
    }
  };

  return (
    <div className="min-w-0">
      <div role="tablist" aria-label="Lesson sections" className="-mx-6 flex gap-1 overflow-x-auto border-b border-rule px-6 sm:mx-0 sm:px-0">
        {panels.map((p, i) => {
          const on = p.id === active;
          return (
            <button
              key={p.id}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              id={`tab-${p.id}`}
              type="button"
              role="tab"
              aria-selected={on}
              aria-controls={`panel-${p.id}`}
              tabIndex={on ? 0 : -1}
              onClick={() => select(p.id)}
              onKeyDown={(e) => onKeyDown(e, i)}
              className={`-mb-px min-h-[46px] shrink-0 whitespace-nowrap border-b-2 px-4 text-[15px] ${on ? "border-lime font-medium text-paper" : "border-transparent text-muted hover:text-paper"}`}
            >
              {p.label}
            </button>
          );
        })}
      </div>
      {panels.map((p) => (
        <div
          key={p.id}
          id={`panel-${p.id}`}
          role="tabpanel"
          aria-labelledby={`tab-${p.id}`}
          hidden={p.id !== active}
          tabIndex={0}
          className="pt-8 focus-visible:outline-none"
        >
          {p.content}
        </div>
      ))}
    </div>
  );
}
