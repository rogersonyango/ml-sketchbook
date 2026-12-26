import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/500.css";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { AccountsProvider } from "@/components/AccountsProvider";
import { ProgressSync } from "@/components/ProgressSync";
import { accountsEnabled, enabledProviders } from "@/lib/server/env";
import { site } from "@/lib/site";
import { siteUrl } from "@/lib/seo";
import { themeScript } from "@/lib/theme";
import { Analytics } from "@vercel/analytics/next";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: `${site.name} · ${site.tagline}`, template: `%s · ${site.name}` },
  description: site.description,
  applicationName: site.name,
  openGraph: { siteName: site.name, type: "website", locale: "en_GB" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const accounts = { enabled: accountsEnabled(), providers: enabledProviders() };
  return (
    // suppressHydrationWarning: the theme script sets data-theme before React loads.
    <html lang="en" className={GeistSans.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-screen flex-col">
        <AccountsProvider value={accounts}>
        <a
          href="#main"
          className="sr-only z-50 rounded-lg bg-lime px-4 py-2 font-semibold text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Skip to content
        </a>
        <SiteHeader />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter />
        {accounts.enabled && <ProgressSync />}
        {/* Page-view counts. The script is served by Vercel, so it only loads on a Vercel deployment. */}
        {process.env.VERCEL === "1" && <Analytics />}
        </AccountsProvider>
      </body>
    </html>
  );
}
