"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { isDone, upNext, useProgress, hasStarted } from "@/lib/progress";
import { paths, stations } from "@/lib/paths";
import { sketches } from "@/lib/site";

const ink = "rgb(var(--ink))";

/** The route map: each learning path is a coloured line, each sketch a stop. Stops show this browser's progress. */
export function RouteMap() {
  const router = useRouter();
  const p = useProgress();
  const here = hasStarted(p) ? upNext(p) : undefined;
  const last = stations[sketches[sketches.length - 1].slug];

  return (
    <figure className="m-0 rounded-2xl border border-rule bg-panel p-4 sm:p-5">
      <div className="overflow-x-auto">
        <svg viewBox="0 110 1160 230" className="block h-auto w-full min-w-[720px]" role="img" aria-labelledby="route-map-title">
          <title id="route-map-title">Route map of the learning paths. The same stops are listed below the map.</title>
          <g fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="10">
            {[...paths].reverse().map((path) => (
              <polyline key={path.id} points={path.line.map(([x, y]) => `${x},${y}`).join(" ")} stroke={path.colour} />
            ))}
            <line x1={last[0]} y1={last[1]} x2={last[0] + 150} y2={last[1]} stroke="rgb(var(--construct))" strokeDasharray="2 16" />
          </g>
          <circle cx={last[0] + 160} cy={last[1]} r="12" fill={ink} stroke="rgb(var(--construct))" strokeWidth="3" strokeDasharray="4 4" />
          <text x={last[0] + 160} y={last[1] + 44} textAnchor="middle" fontSize="14" fill="rgb(var(--muted))" fontFamily="Inter, sans-serif">
            More soon
          </text>

          {sketches.map((s) => {
            const [x, y] = stations[s.slug];
            const done = isDone(p, s.slug);
            const isHere = s.slug === here;
            return (
              <g
                key={s.slug}
                className="cursor-pointer"
                onClick={() => router.push(`/sketches/${s.slug}`)}
                aria-hidden="true"
              >
                {isHere ? (
                  <>
                    <circle cx={x} cy={y} r="21" fill={ink} stroke="rgb(var(--lime))" strokeWidth="5" />
                    <circle cx={x} cy={y} r="7" fill="rgb(var(--lime))" />
                  </>
                ) : (
                  <circle cx={x} cy={y} r="17" fill={done ? "rgb(var(--lime))" : ink} stroke={done ? ink : "rgb(var(--paper))"} strokeWidth="4" />
                )}
                <text
                  x={x}
                  y={y + 52}
                  textAnchor="middle"
                  fontSize="16"
                  fontWeight="600"
                  fill="rgb(var(--paper))"
                  fontFamily="Inter, sans-serif"
                  className="svg-label"
                  style={{ fontFamily: "Inter, sans-serif" }}
                >
                  {s.title}
                </text>
                {(done || isHere) && (
                  <text x={x} y={y - 38} textAnchor="middle" fontSize="13" fill={isHere ? "rgb(var(--lime))" : "rgb(var(--muted))"} className="svg-label">
                    {isHere ? "you are here" : "done"}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
      <figcaption className="mt-3 flex flex-wrap gap-x-6 gap-y-2 border-t border-rule pt-3 text-[14px] text-body">
        {paths.map((path) => (
          <Link key={path.id} href={`#${path.id}`} className="inline-flex items-center gap-2 text-body hover:text-lime">
            <span className="h-1.5 w-[22px] rounded-full" style={{ background: path.colour }} aria-hidden="true" />
            {path.name} · {path.stops.length} stops
          </Link>
        ))}
        <span className="text-muted sm:ml-auto">Click a stop to open it</span>
      </figcaption>
    </figure>
  );
}
