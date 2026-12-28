import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { Container, PageHeader } from "@/components/ui";
import { site } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  path: "/privacy",
  title: "Privacy",
  description: "What ML Sketchbook stores about you, and how to delete it.",
});

const p = "my-4 text-[17px] leading-[1.7] text-body";
const h2 = "mb-3 mt-12 font-display text-[24px] font-semibold text-paper";

export default function PrivacyPage() {
  return (
    <>
      <PageHeader title="Privacy" lede="What this site stores about you, and how to delete it." />
      <Container className="pb-24 pt-10">
        <div className="max-w-[700px]">
          <h2 className={`${h2} mt-0`}>Without an account</h2>
          <p className={p}>
            Your progress (which sketches you&apos;ve opened, the last tab you read, quiz scores and what you&apos;ve marked
            as done) is saved in your own browser&apos;s storage. It never leaves your device. Clearing it from the progress
            page, or clearing your browser&apos;s site data, removes it.
          </p>
          <h2 className={h2}>With an account</h2>
          <p className={p}>
            When you sign in with GitHub or Google, we store the name, email address and profile picture they share, and your
            progress, so it can follow you between devices. We don&apos;t ask for access to anything else in your GitHub or
            Google account.
          </p>
          <p className={p}>
            A cookie keeps you signed in. For each sign-in we also keep your IP address, your browser&apos;s name and version,
            and the access key GitHub or Google gives us, which is encrypted. The site doesn&apos;t use that key for anything
            after you&apos;ve signed in.
          </p>
          <p className={p}>
            This is only used to sign you in and save your progress. We don&apos;t sell it or share it with anyone else. It&apos;s
            stored in a database run by Prisma, and the site is hosted by Vercel.
          </p>
          <p className={p}>
            You can delete your account at any time from the progress page. That removes your account and all your saved
            progress.
          </p>
          <h2 className={h2}>Visit counts</h2>
          <p className={p}>
            The site counts page views with Vercel Web Analytics, which uses no cookies and stores no personal information.
            It tells us which pages are read, not who reads them.
          </p>
          <h2 className={h2}>Questions</h2>
          <p className={p}>
            Open an issue on <a href={site.repoUrl} className="text-lime hover:underline">GitHub</a>.
          </p>
        </div>
      </Container>
    </>
  );
}
