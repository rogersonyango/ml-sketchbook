import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { SignInButtons } from "@/components/SignInButtons";
import { Container, buttonSecondary } from "@/components/ui";
import { accountsEnabled, enabledProviders } from "@/lib/server/env";

export const metadata: Metadata = pageMetadata({
  path: "/sign-in",
  title: "Sign in",
  description: "Sign in to keep your progress on any device.",
  index: false,
});

export default function SignInPage() {
  const enabled = accountsEnabled();
  return (
    <div className="bg-grid">
      <Container className="flex min-h-[70vh] items-center justify-center py-16">
        <div className="w-full max-w-[440px] rounded-2xl border border-rule bg-ink p-8 sm:p-10">
          <h1 className="m-0 font-display text-[32px] font-bold tracking-[-0.025em]">Sign in</h1>
          {enabled ? (
            <>
              <p className="mb-7 mt-3 text-[16px] leading-[1.6] text-body">
                Keep your progress on any device. Everything you&apos;ve already done in this browser comes with you.
              </p>
              <SignInButtons providers={enabledProviders()} />
              <p className="mb-0 mt-7 text-[13px] leading-[1.6] text-muted">
                You don&apos;t need an account to use the sketches. Signing in just saves your progress.{" "}
                <Link href="/privacy" className="text-body underline-offset-4 hover:text-lime hover:underline">
                  What we store
                </Link>
                .
              </p>
            </>
          ) : (
            <>
              <p className="mb-7 mt-3 text-[16px] leading-[1.6] text-body">
                Accounts aren&apos;t set up on this copy of the site. Your progress is still saved in this browser.
              </p>
              <Link href="/progress" className={buttonSecondary}>
                Your progress
              </Link>
            </>
          )}
        </div>
      </Container>
    </div>
  );
}
