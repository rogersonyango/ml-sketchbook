import Link from "next/link";
import { LogoMark } from "./Logo";
import { site } from "@/lib/site";

interface Props {
  number: string;
  title: string;
  /** Notebook file name under /notebooks. */
  notebook: string;
  /** Source file path from the repo root. */
  source: string;
}

/** Breadcrumb bar at the top of every sketch page. */
export function SketchHeader({ number, title, notebook, source }: Props) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-3 border-b border-rule py-5 font-mono text-[13px]">
      <div className="flex items-center gap-3">
        <Link href="/" aria-label={`${site.name} home`}>
          <LogoMark size={24} construction={false} />
        </Link>
        <Link href="/" className="text-body hover:text-lime">{site.name}</Link>
        <span className="text-muted">/</span>
        <span className="text-paper">{number} · {title}</span>
      </div>
      <nav className="flex flex-wrap gap-5">
        <a href={site.notebookUrl(notebook)} className="text-body hover:text-lime">Notebook ↗</a>
        <a href={site.colabUrl(notebook)} className="text-body hover:text-lime">Open in Colab ↗</a>
        <a href={`${site.repoUrl}/blob/main/${source}`} className="text-body hover:text-lime">Source ↗</a>
      </nav>
    </header>
  );
}
