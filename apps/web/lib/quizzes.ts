export interface QuizQuestion {
  prompt: string;
  options: string[];
  /** Index into options. */
  answer: number;
  explanation: string;
}

export const quizzes: Record<string, QuizQuestion[]> = {
  "gradient-descent": [
    {
      prompt: "On x² + 8y², you raise η from 0.10 to 0.14 and the path flies off the map. What's happening?",
      options: [
        "The minimum moved",
        "Each step across the valley overshoots by more than the last, so the bounces grow",
        "The gradient is computed wrongly when η is large",
      ],
      answer: 1,
      explanation: "Across the valley, each step multiplies y by (1 − 16η). At η = 0.14 that's −1.24: the sign flips and the size grows every step.",
    },
    {
      prompt: "Even at a safe η, the path zig-zags. Why?",
      options: [
        "The gradient has random noise in it",
        "The learning rate shrinks after every step",
        "The valley is much steeper across than along, so any useful step overshoots sideways",
      ],
      answer: 2,
      explanation: "The gradient points mostly across the steep sides, not along the valley floor, so each step bounces to the other side.",
    },
    {
      prompt: "What does the gradient at a point tell you?",
      options: [
        "The direction of steepest ascent, and how steep it is",
        "Where the minimum is",
        "The direction of steepest descent",
      ],
      answer: 0,
      explanation: "The gradient points uphill. Gradient descent steps the opposite way, scaled by η.",
    },
  ],
  "k-means": [
    {
      prompt: "Why is k-means guaranteed to stop?",
      options: [
        "It runs for a fixed number of steps",
        "Neither step can increase the inertia, and there are only so many ways to group the points",
        "The centres always reach the best possible split",
      ],
      answer: 1,
      explanation: "Assigning and averaging can only lower the total squared distance, so it can't cycle forever. It can stop at a worse split, though.",
    },
    {
      prompt: "You start all three centres in a row along the top. What can happen?",
      options: [
        "It settles on a worse grouping and never leaves it",
        "It refuses to run",
        "It always finds the same answer as a good start",
      ],
      answer: 0,
      explanation: "That's a local optimum. In the notebook, about one in five random starts ends worse. The usual fix is several starts, keeping the lowest inertia.",
    },
    {
      prompt: "On long, stretched clusters, k-means often cuts them the wrong way. Why?",
      options: [
        "It needs more iterations",
        "The centres can't move far enough",
        "Each point joins its nearest centre, which assumes round clusters of similar size",
      ],
      answer: 2,
      explanation: "Nearest-centre boundaries are straight lines halfway between centres, which suits round blobs, not long ones.",
    },
  ],
  pca: [
    {
      prompt: "What does multiplying v by the covariance matrix C, again and again, do?",
      options: [
        "Swings v round to the direction of greatest spread",
        "Shrinks v towards zero",
        "Turns v by the same angle every step",
      ],
      answer: 0,
      explanation: "C stretches the long axis most, so that part of v grows fastest. Rescaling each step keeps v a unit direction.",
    },
    {
      prompt: "One feature is in centimetres and the other in metres. You don’t standardise. What happens?",
      options: [
        "Nothing: PCA ignores units",
        "The direction lines up with the centimetre feature, because its numbers are far bigger",
        "PCA fails to converge",
      ],
      answer: 1,
      explanation: "Covariance is measured in the features' own units, so the feature with bigger numbers looks more spread out.",
    },
    {
      prompt: "On a round cloud, v barely settles. Why?",
      options: [
        "There are too few points",
        "The covariance matrix is zero",
        "Every direction has about the same spread, so none wins",
      ],
      answer: 2,
      explanation: "When the top two eigenvalues are nearly equal, each multiply barely favours one direction, and any answer is about as good as another.",
    },
  ],
  "decision-trees": [
    {
      prompt: "What does a Gini impurity of 0 mean for a group of points?",
      options: ["It's an even 50/50 mix", "Every point in it has the same class", "It has no points"],
      answer: 1,
      explanation: "Gini is 1 − (p₀² + p₁²). With one class only, that's 1 − 1 = 0.",
    },
    {
      prompt: "In the notebook, removing the depth limit gives 100% training accuracy. What happens on the test set?",
      options: [
        "It drops, from 91.8% at depth 3 to 86.5%",
        "It rises to 100% as well",
        "It stays exactly the same",
      ],
      answer: 0,
      explanation: "The unlimited tree carves out a box for every noisy label in the training data. That's overfitting.",
    },
    {
      prompt: "Why does a tree need so many splits for a diagonal boundary?",
      options: [
        "Gini can't score diagonal splits",
        "Trees can only split on x",
        "Every question splits on one axis, so the diagonal is built from many small steps",
      ],
      answer: 2,
      explanation: "Each split is a horizontal or vertical line, so a diagonal ends up as a staircase.",
    },
  ],
  attention: [
    {
      prompt: "What does softmax do to a row of scores?",
      options: [
        "Keeps the biggest score and zeroes the rest",
        "Turns them into positive weights that add up to 1",
        "Sorts them from largest to smallest",
      ],
      answer: 1,
      explanation: "Bigger scores get much bigger weights, so scaling the scores up (the “Too sharp” preset) pushes nearly all the weight onto one word.",
    },
    {
      prompt: "Without positions, both “the”s get identical attention. Why?",
      options: [
        "Attention only compares vectors, and the two “the”s have the same vector",
        "The causal mask hides one of them",
        "Softmax rounds them to the same value",
      ],
      answer: 0,
      explanation: "Nothing in QKᵀ or softmax knows where a word sits. Adding a different vector per position fixes that.",
    },
    {
      prompt: "What does the causal mask stop?",
      options: ["Each word attending to itself", "Every word attending to “the”", "Each word attending to the words after it"],
      answer: 2,
      explanation: "Scores for later words are set to −∞ before softmax, so their weights become exactly 0.",
    },
  ],
};
