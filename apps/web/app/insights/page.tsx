import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { Container, PageHeader } from "@/components/ui";
import { formatDate, publishedPosts } from "@/lib/insights";
import { site } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  path: "/insights",
  title: "Insights",
  description: "Notes on building the sketches, and the things they show about machine learning.",
});

export default function InsightsPage() {
  const posts = publishedPosts();
  return (
    <>
      <PageHeader title="Insights" lede="Notes on building the sketches, and the things they show about machine learning." />
      <Container className="pb-24 pt-10">
        <div className="max-w-[820px]">
          {posts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-edge p-8">
              <p className="m-0 font-display text-[20px] font-semibold">The first posts are being written.</p>
              <p className="mb-0 mt-2 text-[15px] text-muted">
                Star the <a href={site.repoUrl} className="text-lime hover:underline">repository</a> to hear when they&apos;re out.
              </p>
            </div>
          ) : (
            posts.map((post) => (
              <Link
                key={post.slug}
                href={`/insights/${post.slug}`}
                className="grid gap-1 border-t border-rule py-6 text-paper hover:text-paper sm:grid-cols-[130px_1fr] sm:gap-6"
              >
                <span className="font-mono text-[13px] text-muted">
                  {formatDate(post.date)}
                  {post.draft && <span className="ml-2 text-warn">draft</span>}
                </span>
                <span className="flex flex-col gap-1.5">
                  <span className="font-display text-[21px] font-semibold leading-[1.3] hover:text-lime">{post.title}</span>
                  <span className="text-[15px] text-muted">{post.summary}</span>
                </span>
              </Link>
            ))
          )}
        </div>
      </Container>
    </>
  );
}
