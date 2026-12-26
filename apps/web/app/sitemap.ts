import type { MetadataRoute } from "next";
import { publishedPosts } from "@/lib/insights";
import { absolute } from "@/lib/seo";
import { sketches } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["/", "/sketches", "/paths", "/glossary", "/insights", "/resources", "/about", "/contribute", "/privacy"];
  return [
    ...pages.map((path) => ({ url: absolute(path), changeFrequency: "monthly" as const, priority: path === "/" ? 1 : 0.6 })),
    ...sketches.map((s) => ({ url: absolute(`/sketches/${s.slug}`), changeFrequency: "monthly" as const, priority: 0.9 })),
    ...publishedPosts()
      .filter((p) => !p.draft)
      .map((p) => ({ url: absolute(`/insights/${p.slug}`), lastModified: p.date, priority: 0.7 })),
  ];
}
