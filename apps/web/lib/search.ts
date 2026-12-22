import { glossary } from "./glossary";
import { paths } from "./paths";
import { sketches } from "./site";

export interface SearchItem {
  kind: "Sketch" | "Term" | "Path" | "Page";
  title: string;
  text: string;
  href: string;
}

const pages: SearchItem[] = [
  { kind: "Page", title: "All sketches", text: "index grid topics", href: "/sketches" },
  { kind: "Page", title: "Route map", text: "learning paths where to start", href: "/paths" },
  { kind: "Page", title: "Glossary", text: "terms definitions words", href: "/glossary" },
  { kind: "Page", title: "Notebooks and resources", text: "numpy notebooks colab books courses reading", href: "/resources" },
  { kind: "Page", title: "Insights", text: "blog posts writing", href: "/insights" },
  { kind: "Page", title: "Contribute", text: "github add a sketch open source", href: "/contribute" },
  { kind: "Page", title: "About", text: "who why project", href: "/about" },
  { kind: "Page", title: "Your progress", text: "saved done account", href: "/progress" },
];

export const searchIndex: SearchItem[] = [
  ...sketches.map((s) => ({
    kind: "Sketch" as const,
    title: s.title,
    text: `${s.topic} ${s.blurb} ${s.description}`,
    href: `/sketches/${s.slug}`,
  })),
  ...glossary.map((t) => ({ kind: "Term" as const, title: t.term, text: t.definition, href: `/glossary#${t.id}` })),
  ...paths.map((p) => ({ kind: "Path" as const, title: p.name, text: p.blurb, href: `/paths#${p.id}` })),
  ...pages,
];

/** Title matches first, then matches anywhere in the text. */
export function search(query: string, limit = 8): SearchItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const inTitle: SearchItem[] = [];
  const inText: SearchItem[] = [];
  for (const item of searchIndex) {
    if (item.title.toLowerCase().includes(q)) inTitle.push(item);
    else if (item.text.toLowerCase().includes(q)) inText.push(item);
  }
  return [...inTitle, ...inText].slice(0, limit);
}
