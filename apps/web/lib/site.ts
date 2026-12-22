/** Everything that links to the repository goes through here. */
const repoUrl = "https://github.com/rogersonyango/ml-sketchbook";

export const site = {
  name: "ML Sketchbook",
  tagline: "Don't just learn. Experiment.",
  description:
    "Interactive machine learning sketches. Drag the points, change the learning rate and watch the from-scratch code run, one line at a time.",
  repoUrl,
  notebooksUrl: `${repoUrl}/tree/main/notebooks`,
  notebookUrl: (file: string) => `${repoUrl}/blob/main/notebooks/${file}`,
  colabUrl: (file: string) =>
    `https://colab.research.google.com/github/${repoUrl.replace("https://github.com/", "")}/blob/main/notebooks/${file}`,
  sourceUrl: (path: string) => `${repoUrl}/blob/main/${path}`,
};

export type Topic = "Optimisation" | "Unsupervised" | "Supervised" | "Deep learning";

export const topics: Topic[] = ["Optimisation", "Unsupervised", "Supervised", "Deep learning"];

export interface SketchEntry {
  number: string;
  title: string;
  slug: string;
  topic: Topic;
  /** One line for cards. */
  blurb: string;
  /** How to make it fail, finishing the sentence "Break it by…". */
  breakIt: string;
  /** Meta description and the line under the lesson title. */
  description: string;
  /** Notebook file name under /notebooks. */
  notebook: string;
  /** Source file path from the repo root. */
  source: string;
}

export const sketches: SketchEntry[] = [
  {
    number: "01",
    title: "Gradient descent",
    slug: "gradient-descent",
    topic: "Optimisation",
    blurb: "Walk down a valley, then push the step size until it breaks.",
    breakIt: "pushing the step size past 0.125",
    description: "Watch gradient descent walk down a narrow valley, then push the learning rate until it breaks.",
    notebook: "01_gradient_descent.ipynb",
    source: "packages/core/src/gradient-descent.ts",
  },
  {
    number: "02",
    title: "K-means",
    slug: "k-means",
    topic: "Unsupervised",
    blurb: "Drag the centres and watch them settle, or get stuck.",
    breakIt: "starting the centres in a row",
    description: "Watch k-means move its centres until they settle, and see how a bad start leaves it stuck.",
    notebook: "02_kmeans.ipynb",
    source: "packages/core/src/kmeans.ts",
  },
  {
    number: "03",
    title: "PCA",
    slug: "pca",
    topic: "Unsupervised",
    blurb: "Watch a direction swing round to the long axis of the data.",
    breakIt: "adding an outlier, or skipping scaling",
    description: "Find the direction your data is most spread along, and see how outliers and units pull it away.",
    notebook: "03_pca.ipynb",
    source: "packages/core/src/pca.ts",
  },
  {
    number: "04",
    title: "Decision trees",
    slug: "decision-trees",
    topic: "Supervised",
    blurb: "Grow a tree a question at a time, then watch it overfit.",
    breakIt: "removing the depth limit",
    description: "Grow a decision tree one question at a time, and watch it overfit when nothing stops it.",
    notebook: "04_decision_trees.ipynb",
    source: "packages/core/src/decision-tree.ts",
  },
  {
    number: "05",
    title: "Attention",
    slug: "attention",
    topic: "Deep learning",
    blurb: "See where each word looks, and why transformers need positions.",
    breakIt: "turning off positions",
    description:
      "See scaled dot-product attention one step at a time, add a causal mask, and find out why transformers need positions.",
    notebook: "05_attention.ipynb",
    source: "packages/core/src/attention.ts",
  },
];

export function getSketch(slug: string): SketchEntry {
  const s = sketches.find((x) => x.slug === slug);
  if (!s) throw new Error(`Unknown sketch: ${slug}`);
  return s;
}

export function nextSketch(slug: string): SketchEntry | undefined {
  const i = sketches.findIndex((x) => x.slug === slug);
  return sketches[i + 1];
}

export function prevSketch(slug: string): SketchEntry | undefined {
  const i = sketches.findIndex((x) => x.slug === slug);
  return i > 0 ? sketches[i - 1] : undefined;
}

/** Main navigation, in order. */
export const nav = [
  { href: "/sketches", label: "Sketches" },
  { href: "/paths", label: "Paths" },
  { href: "/insights", label: "Insights" },
  { href: "/resources", label: "Resources" },
] as const;
