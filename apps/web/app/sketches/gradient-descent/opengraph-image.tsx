import { ogSize, sketchCard } from "@/lib/og";
import { getSketch } from "@/lib/site";

export const alt = `${getSketch("gradient-descent").title}: an interactive sketch on ML Sketchbook`;
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return sketchCard("gradient-descent");
}
