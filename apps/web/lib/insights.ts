import type { MDXContent } from "mdx/types";

/**
 * Insights posts. Each one is an MDX file in content/insights.
 * Drafts show up in `npm run dev` so you can preview them, and are left out of production builds.
 */
export interface Post {
  slug: string;
  title: string;
  /** Title for search results, when people search in different words from the headline. */
  searchTitle?: string;
  /** ISO date, e.g. "2027-01-15". */
  date: string;
  summary: string;
  draft?: boolean;
  load: () => Promise<{ default: MDXContent }>;
}

const posts: Post[] = [
  {
    slug: "why-k-means-gets-stuck",
    title: "Why K-means gets stuck",
    date: "2027-01-01",
    summary: "I ran it from ten thousand random starts. About one in four went wrong, and nearly all of those went wrong the same way.",
    draft: true,
    load: () => import("@/content/insights/why-k-means-gets-stuck.mdx"),
  },
  {
    slug: "why-attention-divides-by-sqrt-dk",
    title: "Why does attention divide by √dₖ?",
    searchTitle: "Why does attention divide by sqrt(d_k)?",
    date: "2027-01-01",
    summary: "Without the square root of d_k, softmax puts nearly all its weight on one word and stops learning. See it happen with a slider.",
    draft: true,
    load: () => import("@/content/insights/why-attention-divides-by-sqrt-dk.mdx"),
  },
  {
    slug: "elbow-method-no-clear-elbow",
    title: "The elbow method has no clear elbow. Now what?",
    searchTitle: "Elbow method with no clear elbow: how to choose k",
    date: "2027-01-01",
    summary: "Four ways to choose the number of clusters for K-means, tested on data where the right answer is known, including data with no clusters.",
    draft: true,
    load: () => import("@/content/insights/elbow-method-no-clear-elbow.mdx"),
  },
  {
    slug: "which-algorithms-need-feature-scaling",
    title: "Which machine learning algorithms need feature scaling?",
    searchTitle: "Which ML algorithms need feature scaling? A tested list",
    date: "2027-01-01",
    summary: "k-NN, SVM, K-means and PCA do. Trees don't. Each one tested with and without scaling, with pictures of what changes.",
    draft: true,
    load: () => import("@/content/insights/which-algorithms-need-feature-scaling.mdx"),
  },
];

const showDrafts = process.env.NODE_ENV === "development";

export function publishedPosts(): Post[] {
  return posts.filter((p) => showDrafts || !p.draft).sort((a, b) => b.date.localeCompare(a.date));
}

export function getPost(slug: string): Post | undefined {
  return publishedPosts().find((p) => p.slug === slug);
}

export function formatDate(iso: string) {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}
