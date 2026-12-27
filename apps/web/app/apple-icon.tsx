import { ImageResponse } from "next/og";
import { darkLogoPalette, logoSvg } from "@/components/Logo";

/** The icon phones use when the site is saved to the home screen. They round the corners themselves. */
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#131416" }}>
        {/* The standard drawing: the large one's guide lines don't belong on an icon. */}
        {logoSvg(122, darkLogoPalette, false)}
      </div>
    ),
    size,
  );
}
