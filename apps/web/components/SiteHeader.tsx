import Link from "next/link";
import { LogoMark } from "./Logo";
import { site } from "@/lib/site";

export function SiteHeader() {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-rule py-7">
      <Link href="/" className="flex items-center gap-3 text-paper hover:text-paper">
        <LogoMark size={30} />
        <span className="font-display text-[19px] font-semibold tracking-[-0.01em]">{site.name}</span>
      </Link>
      <nav className="flex flex-wrap items-center gap-7 text-[15px]">
        <Link href="/#contents" className="text-paper hover:text-lime">Sketches</Link>
        <a href={`${site.repoUrl}/tree/main/notebooks`} className="text-paper hover:text-lime">Notebooks</a>
        <a
          href={site.repoUrl}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-edge px-4 font-mono text-[13px] text-paper hover:border-lime hover:text-lime"
        >
          ★ Star on GitHub
        </a>
      </nav>
    </header>
  );
}
