/** Change repoUrl once the GitHub repository exists. Everything else links from here. */
const repoUrl = "https://github.com/rogersonyango/ml-sketchbook";

export const site = {
  name: "ML Sketchbook",
  tagline: "Don't just learn. Experiment.",
  description:
    "Interactive machine learning sketches. Drag the points, change the learning rate and watch the from-scratch code run, one line at a time.",
  repoUrl,
  notebookUrl: (file: string) => `${repoUrl}/blob/main/notebooks/${file}`,
  colabUrl: (file: string) =>
    `https://colab.research.google.com/github/${repoUrl.replace("https://github.com/", "")}/blob/main/notebooks/${file}`,
};

export type SketchStatus = "live" | "next" | "planned";

export interface SketchEntry {
  number: string;
  title: string;
  slug: string;
  status: SketchStatus;
}

export const sketches: SketchEntry[] = [
  { number: "01", title: "Gradient descent", slug: "gradient-descent", status: "live" },
  { number: "02", title: "K-means", slug: "k-means", status: "next" },
  { number: "03", title: "PCA", slug: "pca", status: "planned" },
  { number: "04", title: "Decision trees", slug: "decision-trees", status: "planned" },
  { number: "05", title: "Attention", slug: "attention", status: "planned" },
];
