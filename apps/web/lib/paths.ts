/** Learning paths: ordered routes through the sketches, drawn as lines on the route map. */
export interface LearningPath {
  id: string;
  name: string;
  /** One line for cards. */
  blurb: string;
  /** A CSS colour; follows the light/dark theme. */
  colour: string;
  /** Sketch slugs, in the order to take them. */
  stops: string[];
  /** The line's shape on the route map, in map coordinates. */
  line: [number, number][];
}

/** Where each sketch sits on the route map (the map's viewBox is 0 110 1160 230). */
export const stations: Record<string, [number, number]> = {
  "gradient-descent": [100, 190],
  "k-means": [300, 190],
  pca: [500, 190],
  "decision-trees": [700, 190],
  attention: [900, 190],
};

export const paths: LearningPath[] = [
  {
    id: "foundations",
    name: "Foundations",
    blurb: "All five sketches, in order.",
    colour: "rgb(var(--lime))",
    stops: ["gradient-descent", "k-means", "pca", "decision-trees", "attention"],
    line: [
      [100, 190],
      [900, 190],
    ],
  },
  {
    id: "structure",
    name: "Finding structure",
    blurb: "K-means and PCA: patterns without labels.",
    colour: "rgb(var(--blue))",
    stops: ["k-means", "pca"],
    line: [
      [300, 174],
      [500, 174],
    ],
  },
  {
    id: "transformers",
    name: "Towards transformers",
    blurb: "Gradient descent, then attention.",
    colour: "rgb(var(--pink))",
    stops: ["gradient-descent", "attention"],
    line: [
      [100, 206],
      [195, 206],
      [265, 300],
      [735, 300],
      [805, 206],
      [900, 206],
    ],
  },
];

export function pathsThrough(slug: string): { path: LearningPath; index: number }[] {
  return paths.filter((p) => p.stops.includes(slug)).map((path) => ({ path, index: path.stops.indexOf(slug) }));
}

export const mainPath = paths[0];
