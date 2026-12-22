"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LogoMark } from "./Logo";
import { SearchBox } from "./SearchBox";
import { nav, site } from "@/lib/site";

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** The site-wide nav: logo, sections, search and the progress button. Collapses into a menu on small screens. */
export function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => setMenuOpen(false), [pathname]);

  return (
    <header className="relative z-40 border-b border-rule bg-ink/90 backdrop-blur">
      <div className="mx-auto flex max-w-[1240px] items-center gap-6 px-6 py-4 sm:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-2.5 text-paper hover:text-paper">
          <LogoMark size={26} />
          <span className="font-display text-[18px] font-semibold tracking-[-0.01em]">{site.name}</span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-6 text-[15px] lg:flex">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(pathname, item.href) ? "page" : undefined}
              className={isActive(pathname, item.href) ? "text-paper" : "text-body hover:text-lime"}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto hidden items-center gap-3 lg:flex">
          <SearchBox className="w-[230px] xl:w-[260px]" />
          <Link
            href="/progress"
            className="inline-flex min-h-[40px] items-center whitespace-nowrap rounded-lg bg-lime px-4 text-[14px] font-semibold text-ink hover:bg-paper hover:text-ink"
          >
            Your progress
          </Link>
        </div>

        <button
          type="button"
          className="ml-auto inline-flex h-11 w-11 items-center justify-center rounded-lg border border-edge text-paper lg:hidden"
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          onClick={() => setMenuOpen((o) => !o)}
        >
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
            {menuOpen ? (
              <path d="M3 3 L15 15 M15 3 L3 15" stroke="currentColor" strokeWidth="1.8" />
            ) : (
              <path d="M2 5 H16 M2 9 H16 M2 13 H16" stroke="currentColor" strokeWidth="1.8" />
            )}
          </svg>
        </button>
      </div>

      {menuOpen && (
        <div id="mobile-menu" className="border-t border-rule px-6 pb-5 pt-3 lg:hidden">
          <SearchBox className="mb-3" onNavigate={() => setMenuOpen(false)} />
          <nav aria-label="Main" className="flex flex-col">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(pathname, item.href) ? "page" : undefined}
                className="flex min-h-[44px] items-center border-b border-rule text-[16px] text-paper"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <Link
            href="/progress"
            className="mt-4 inline-flex min-h-[44px] w-full items-center justify-center rounded-lg bg-lime text-[15px] font-semibold text-ink"
          >
            Your progress
          </Link>
        </div>
      )}
    </header>
  );
}
