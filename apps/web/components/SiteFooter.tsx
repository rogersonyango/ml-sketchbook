import Link from "next/link";
import { LogoMark } from "./Logo";
import { site } from "@/lib/site";

const columns = [
  {
    title: "Learn",
    links: [
      { href: "/sketches", label: "Sketches" },
      { href: "/paths", label: "Paths" },
      { href: "/glossary", label: "Glossary" },
      { href: "/progress", label: "Your progress" },
    ],
  },
  {
    title: "Read",
    links: [
      { href: "/insights", label: "Insights" },
      { href: "/resources", label: "Resources" },
      { href: site.notebooksUrl, label: "Notebooks ↗" },
    ],
  },
  {
    title: "Project",
    links: [
      { href: "/about", label: "About" },
      { href: "/contribute", label: "Contribute" },
      { href: "/privacy", label: "Privacy" },
      { href: site.repoUrl, label: "GitHub ↗" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-rule">
      <div className="mx-auto grid max-w-[1240px] gap-10 px-6 py-12 sm:px-8 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="flex flex-col gap-3">
          <Link href="/" className="flex items-center gap-2.5 text-paper hover:text-paper">
            <LogoMark size={24} />
            <span className="font-display text-[17px] font-semibold">{site.name}</span>
          </Link>
          <p className="m-0 text-[14px] text-muted">{site.tagline}</p>
          <p className="m-0 text-[13px] text-muted">Open source, MIT licensed.</p>
        </div>
        {columns.map((col) => (
          <div key={col.title}>
            <h2 className="mb-3 mt-0 font-mono text-[12px] font-normal uppercase tracking-[0.08em] text-muted">{col.title}</h2>
            <ul className="m-0 flex list-none flex-col gap-2 p-0 text-[14px]">
              {col.links.map((l) => (
                <li key={l.href}>
                  {l.href.startsWith("http") ? (
                    <a href={l.href} className="text-body hover:text-lime">{l.label}</a>
                  ) : (
                    <Link href={l.href} className="text-body hover:text-lime">{l.label}</Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </footer>
  );
}
