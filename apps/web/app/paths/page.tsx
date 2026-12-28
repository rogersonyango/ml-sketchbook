import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { RouteMap } from "@/components/RouteMap";
import { PathList } from "@/components/PathList";
import { Container, PageHeader } from "@/components/ui";

export const metadata: Metadata = pageMetadata({
  path: "/paths",
  title: "Machine learning paths",
  description: "Three routes through the sketches, depending on where you want to end up.",
});

export default function PathsPage() {
  return (
    <>
      <PageHeader title="Paths" lede="Three routes through the sketches. Pick a line and ride it, or start anywhere: every sketch stands on its own." />
      <Container className="pb-24 pt-12">
        <RouteMap />
        <div className="mt-12">
          <PathList />
        </div>
      </Container>
    </>
  );
}
