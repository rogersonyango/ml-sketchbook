import type { MDXContent } from "mdx/types";

/**
 * Insights posts. Each one is an MDX file in content/insights.
 * Drafts show up in `npm run dev` so you can preview them, and are left out of production builds.
 */
export interface Post {
  slug: string;
  title: string;
  /** ISO date, e.g. "2027-01-15". */
  date: string;
  summary: string;
  draft?: boolean;
  load: () => Promise<{ default: MDXContent }>;
}

const posts: Post[] = [
  {
    slug: "why-k-means-gets-stuck",
    title: "Why one in five K-means runs gets the wrong answer",
    date: "2027-01-01",
    summary: "[One-line summary of the post]",
    draft: true,
    load: () => import("@/content/insights/why-k-means-gets-stuck.mdx"),
  },
  {
    slug: "typescript-numpy-parity",
    title: "Making TypeScript and NumPy agree to twelve decimal places",
    date: "2027-01-01",
    summary: "[One-line summary of the post]",
    draft: true,
    load: () => import("@/content/insights/typescript-numpy-parity.mdx"),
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
