import type { Metadata } from "next";
import { site } from "./site";

// Set SITE_URL in production. On Vercel it falls back to the project's production domain.
export const siteUrl = (
  process.env.SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : undefined) ??
  process.env.BETTER_AUTH_URL ??
  "http://localhost:3000"
).replace(/\/$/, "");

export const absolute = (path: string) => `${siteUrl}${path === "/" ? "" : path}`;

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
  title?: string;
  description: string;
  index?: boolean;
  type?: "website" | "article";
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

export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
