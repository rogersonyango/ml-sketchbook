import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { ProgressView } from "@/components/ProgressView";
import { Container, PageHeader } from "@/components/ui";

export const metadata: Metadata = pageMetadata({
  path: "/progress",
  title: "Your progress",
  description: "What you've finished, where you stopped, and what to break next.",
  index: false,
});

export default function ProgressPage() {
  return (
    <>
      <PageHeader title="Your sketchbook" />
      <Container className="pb-24 pt-10">
        <ProgressView />
      </Container>
    </>
  );
}
