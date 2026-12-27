import { datasets, kmeansEvents, kmeansStarts, type Vec2 } from "@ml-sketchbook/core";
import { KMeansFigure } from "./KMeansFigure";

/** Two finished runs on the same data: one that found the three blobs, and one that got stuck. */
const runs: { init: Vec2[]; title: string; label: string }[] = [
  {
    init: kmeansStarts["good-start"].init,
    title: "All three start in the bottom right",
    label: "K-means finds all three blobs. One centre has travelled from the bottom right to the left blob, and one to the top right.",
  },
  {
    // Start 3 of the notebook's ten thousand.
    init: [[2.658, 2.07], [1.216, 1.82], [7.508, 1.496]],
    title: "Two start on the left",
    label: "K-means is stuck. Two centres share the left blob, and the third sits between the two blobs on the right.",
  },
];

export function KMeansOutcomes() {
  return (
    <figure className="mx-0 my-8">
      <div className="grid gap-4 sm:grid-cols-2">
        {runs.map((run) => {
          const events = kmeansEvents(datasets.threeBlobs, run.init);
          const last = events[events.length - 1];
          return (
            <div key={run.title} className="overflow-hidden rounded-[10px] border border-rule bg-figbg">
              <KMeansFigure points={datasets.threeBlobs} events={events} index={events.length - 1} init={run.init} ariaLabel={run.label} />
              <div className="flex flex-col gap-0.5 px-4 py-3 text-[14px]">
                <span className="text-paper">{run.title}</span>
                <span className="font-mono text-[13px] text-muted">inertia {last.inertia!.toFixed(2)}</span>
              </div>
            </div>
          );
        })}
      </div>
      <figcaption className="mt-3 text-[14px] leading-[1.6] text-muted">
        Hollow rings are where the centres started, and numbered circles are where they stopped.
      </figcaption>
    </figure>
  );
}
