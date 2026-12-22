import type { Metadata } from "next";
import { ProgressView } from "@/components/ProgressView";
import { Container, PageHeader } from "@/components/ui";

export const metadata: Metadata = {
  title: "Your progress",
  description: "What you've finished, where you stopped, and what to break next.",
  robots: { index: false },
};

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
