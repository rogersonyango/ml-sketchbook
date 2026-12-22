/** Glossary entries. Lessons link terms with <Term id="...">; the glossary page lists them all. */
export interface GlossaryEntry {
  id: string;
  term: string;
  /** How the term reads mid-sentence, when that isn't just the term with a lower-case first letter. */
  inline?: string;
  definition: string;
  /** Sketch slugs where the term matters most. */
  sketches: string[];
}

export const glossary: GlossaryEntry[] = [
  {
    id: "loss-function",
    term: "Loss function",
    definition: "A number that measures how wrong the current answer is. Training means making it smaller.",
    sketches: ["gradient-descent"],
  },
  {
    id: "gradient",
    term: "Gradient",
    definition:
      "The direction in which a function rises fastest, with a length that says how steep it is there. Gradient descent steps the opposite way.",
    sketches: ["gradient-descent"],
  },
  {
    id: "learning-rate",
    term: "Learning rate (η)",
    inline: "learning rate η",
    definition: "How far each gradient descent step goes, as a multiple of the gradient. Too small crawls; too big overshoots.",
    sketches: ["gradient-descent"],
  },
  {
    id: "convergence",
    term: "Convergence",
    definition: "When an iterative algorithm settles: each new step changes the answer by less and less.",
    sketches: ["gradient-descent", "k-means", "pca"],
  },
  {
    id: "divergence",
    term: "Divergence",
    definition: "The opposite of convergence: each step moves further away and the numbers blow up.",
    sketches: ["gradient-descent"],
  },
  {
    id: "condition-number",
    term: "Condition number",
    definition:
      "For a bowl-shaped function, how much steeper it is in its steepest direction than its flattest. High values mean narrow valleys and zig-zagging steps.",
    sketches: ["gradient-descent"],
  },
  {
    id: "cluster",
    term: "Cluster",
    definition: "A group of points that sit closer to each other than to the rest.",
    sketches: ["k-means"],
  },
  {
    id: "centroid",
    term: "Centroid",
    definition: "The average position of a group of points. In k-means, each cluster is represented by its centroid.",
    sketches: ["k-means"],
  },
  {
    id: "inertia",
    term: "Inertia",
    definition: "The total squared distance from every point to its cluster's centre. K-means tries to make it small.",
    sketches: ["k-means"],
  },
  {
    id: "local-optimum",
    term: "Local optimum",
    definition:
      "An answer that no small change can improve, even though a better answer exists elsewhere. A bad start can leave k-means stuck in one.",
    sketches: ["k-means"],
  },
  {
    id: "covariance",
    term: "Covariance matrix",
    definition:
      "A small table that summarises how a dataset spreads: how much each feature varies, and how much pairs of features vary together.",
    sketches: ["pca"],
  },
  {
    id: "eigenvector",
    term: "Eigenvector",
    definition:
      "A direction that a matrix only stretches, without turning. The covariance matrix's top eigenvector is the direction of greatest spread.",
    sketches: ["pca"],
  },
  {
    id: "principal-component",
    term: "Principal component",
    definition: "A direction of spread found by PCA. The first one is the direction the data varies along the most.",
    sketches: ["pca"],
  },
  {
    id: "power-iteration",
    term: "Power iteration",
    definition: "Finding a matrix's top eigenvector by multiplying a starting direction by the matrix again and again.",
    sketches: ["pca"],
  },
  {
    id: "standardisation",
    term: "Standardisation",
    definition:
      "Rescaling each feature to have mean 0 and standard deviation 1, so that features measured in big units don't dominate.",
    sketches: ["pca"],
  },
  {
    id: "projection",
    term: "Projection",
    definition: "Dropping each point onto a line, keeping only how far along the line it lands.",
    sketches: ["pca"],
  },
  {
    id: "gini",
    term: "Gini impurity",
    definition: "A score for how mixed a group's classes are: 0 when all points share a class, 0.5 for an even two-class mix.",
    sketches: ["decision-trees"],
  },
  {
    id: "leaf",
    term: "Leaf",
    definition: "The end of a branch in a decision tree. Every point that reaches a leaf gets that leaf's prediction.",
    sketches: ["decision-trees"],
  },
  {
    id: "overfitting",
    term: "Overfitting",
    definition:
      "Learning the training data's noise along with its pattern. The model scores well on data it has seen and worse on new data.",
    sketches: ["decision-trees"],
  },
  {
    id: "test-set",
    term: "Test set",
    definition: "Data held back from training, used to check how a model does on points it has never seen.",
    sketches: ["decision-trees"],
  },
  {
    id: "embedding",
    term: "Embedding",
    definition: "A list of numbers that stands for a word (or anything else). Similar things get nearby lists.",
    sketches: ["attention"],
  },
  {
    id: "dot-product",
    term: "Dot product",
    definition: "Multiply two vectors entry by entry and add up. Big when they point the same way, negative when they point apart.",
    sketches: ["attention"],
  },
  {
    id: "query-key-value",
    term: "Query, key, value",
    definition:
      "The three roles a word plays in attention. Its query asks what it is looking for, each key says what a word offers, and the values are what gets mixed together.",
    sketches: ["attention"],
  },
  {
    id: "softmax",
    term: "Softmax",
    definition: "Turns a row of scores into positive weights that add up to 1, giving bigger scores much bigger weights.",
    sketches: ["attention"],
  },
  {
    id: "causal-mask",
    term: "Causal mask",
    definition: "Stops each word attending to words after it, so a model that writes text can't peek ahead.",
    sketches: ["attention"],
  },
  {
    id: "positional-encoding",
    term: "Positional encoding",
    definition: "A vector added to each word's embedding to say where it sits in the sentence. Without it, attention ignores word order.",
    sketches: ["attention"],
  },
];

/** The term as it reads in the middle of a sentence. */
export function inlineTerm(t: GlossaryEntry): string {
  if (t.inline) return t.inline;
  const second = t.term[1] ?? "";
  // Keep capitals for names and acronyms ("Gini impurity", "PCA").
  if (/^Gini/.test(t.term) || second === second.toUpperCase()) return t.term;
  return t.term[0].toLowerCase() + t.term.slice(1);
}

export function getTerm(id: string): GlossaryEntry {
  const t = glossary.find((x) => x.id === id);
  if (!t) throw new Error(`Unknown glossary term: ${id}`);
  return t;
}
