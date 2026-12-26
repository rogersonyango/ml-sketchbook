import type { Metadata } from "next";
import { site } from "./site";

/**
 * The site's public address, for canonical URLs, the sitemap and social cards.
 * Set SITE_URL in production; on Vercel it falls back to the project's production domain.
 */
export const siteUrl = (
  process.env.SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : undefined) ??
  process.env.BETTER_AUTH_URL ??
  "http://localhost:3000"
).replace(/\/$/, "");

export const absolute = (path: string) => `${siteUrl}${path === "/" ? "" : path}`;

/** Title, description, canonical URL and social tags for one page. */
export function pageMetadata({
  path,
  title,
  description,
  index = true,
  type = "website",
  image: imagePath = "/opengraph-image",
  imageAlt = `${site.name}: ${site.tagline}`,
}: {
  path: string;
  /** Short title: the template adds " · ML Sketchbook" in the browser tab. Omit for the home page. */
  title?: string;
  description: string;
  index?: boolean;
  type?: "website" | "article";
  /** The page's social card: the site card unless the route has its own opengraph-image. */
  image?: string;
  imageAlt?: string;
}): Metadata {
  const full = title ? `${title} · ${site.name}` : `${site.name} · ${site.tagline}`;
  const image = { url: imagePath, width: 1200, height: 630, alt: imageAlt };
  return {
    ...(title ? { title } : {}),
    description,
    alternates: { canonical: path },
    openGraph: { title: full, description, url: path, siteName: site.name, type, locale: "en_GB", images: [image] },
    twitter: { card: "summary_large_image", title: full, description, images: [image] },
    ...(index ? {} : { robots: { index: false, follow: true } }),
  };
}

/** Structured data for search engines, as a JSON-LD script tag. */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
