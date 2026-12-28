import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui";
import { formatDate, getPost, publishedPosts } from "@/lib/insights";
import { JsonLd, absolute, pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return publishedPosts().map((p) => ({ slug: p.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = getPost((await params).slug);
  return post
    ? pageMetadata({ path: `/insights/${post.slug}`, title: post.searchTitle ?? post.title, description: post.summary, type: "article", index: !post.draft })
    : {};
}

export default async function PostPage({ params }: Props) {
  const post = getPost((await params).slug);
  if (!post) notFound();
  const { default: Body } = await post.load();
  return (
    <Container className="pb-24 pt-12">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: post.title,
          description: post.summary,
          datePublished: post.date,
          url: absolute(`/insights/${post.slug}`),
          image: absolute("/opengraph-image"),
          author: { "@type": "Person", name: "Rogers Onyango", url: "https://github.com/rogersonyango" },
          publisher: { "@type": "Organization", name: site.name, url: absolute("/") },
        }}
      />
      <article className="mx-auto max-w-[700px]">
        <Link href="/insights" className="font-mono text-[13px] text-body hover:text-lime">
          ← Insights
        </Link>
        {post.draft && (
          <p className="mb-0 mt-6 rounded-lg border border-warn/50 px-4 py-3 text-[14px] text-warn">
            Draft: only visible in development. Set draft to false in lib/insights.ts to publish it.
          </p>
        )}
        <h1 className="mb-3 mt-6 font-display text-[36px] font-bold leading-[1.15] tracking-[-0.025em] sm:text-[44px]">{post.title}</h1>
        <p className="mb-10 mt-0 font-mono text-[13px] text-muted">{formatDate(post.date)}</p>
        <Body />
      </article>
    </Container>
  );
}
