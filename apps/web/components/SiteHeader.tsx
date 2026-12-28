"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Logo } from "./Logo";
import { SearchBox } from "./SearchBox";
import { AccountButton } from "./AccountButton";
import { ThemeToggle } from "./ThemeToggle";
import { nav } from "@/lib/site";

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader() {
  const pathname = usePathname();
  // Remembers the page the menu was opened on, so it closes when the page changes.
  const [menuPage, setMenuPage] = useState<string | null>(null);
  const menuOpen = menuPage === pathname;

  return (
    <header className="sticky top-0 z-40 border-b border-rule bg-ink/90 backdrop-blur">
      <div className="mx-auto flex max-w-[1240px] items-center gap-6 px-6 py-4 sm:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-2.5 text-paper hover:text-paper">
          <Logo size={26} className="text-[18px]" />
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
          <ThemeToggle />
          <AccountButton />
        </div>

        <button
          type="button"
          className="ml-auto inline-flex h-11 w-11 items-center justify-center rounded-lg border border-edge text-paper lg:hidden"
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          onClick={() => setMenuPage(menuOpen ? null : pathname)}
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
        <div
          id="mobile-menu"
          className="absolute inset-x-0 top-full max-h-[calc(100dvh-100%)] overflow-y-auto overscroll-contain border-y border-rule bg-ink px-6 pb-5 pt-3 lg:hidden"
        >
          <SearchBox className="mb-3" onNavigate={() => setMenuPage(null)} />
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
          <div className="mt-4 flex flex-col gap-2.5">
            <ThemeToggle withLabel />
            <AccountButton block />
          </div>
        </div>
      )}
    </header>
  );
}
