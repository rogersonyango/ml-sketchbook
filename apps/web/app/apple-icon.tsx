import { ImageResponse } from "next/og";
import { darkLogoPalette, logoSvg } from "@/components/Logo";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#131416" }}>
        {logoSvg(122, darkLogoPalette, false)}
      </div>
    ),
    size,
  );
}
