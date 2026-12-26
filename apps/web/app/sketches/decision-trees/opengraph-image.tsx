import { ogSize, sketchCard } from "@/lib/og";
import { getSketch } from "@/lib/site";

export const alt = `${getSketch("decision-trees").title}: an interactive sketch on ML Sketchbook`;
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return sketchCard("decision-trees");
}
