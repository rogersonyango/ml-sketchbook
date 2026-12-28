import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { SketchGrid } from "@/components/SketchGrid";
import { Container, PageHeader } from "@/components/ui";

export const metadata: Metadata = pageMetadata({
  path: "/sketches",
  title: "Interactive machine learning sketches",
  description: "Every interactive machine learning sketch, each built from scratch and checked against a NumPy notebook.",
});

export default function SketchesPage() {
  return (
    <>
      <PageHeader
        title="Sketches"
        lede={
          <>
            Each sketch is one algorithm you can push around, with the from-scratch code running beside it. Not sure where to
            begin? <Link href="/paths" className="text-lime hover:underline">Follow a path</Link>.
          </>
        }
      />
      <Container className="pb-24 pt-12">
        <SketchGrid />
      </Container>
    </>
  );
}
