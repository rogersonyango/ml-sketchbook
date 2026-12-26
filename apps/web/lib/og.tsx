import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { SketchPicture } from "@/components/SketchThumb";
import { getSketch, site } from "./site";

/** Social cards (Open Graph and X): 1200 × 630, drawn at build time. */
export const ogSize = { width: 1200, height: 630 };

// The cards are drawn at build time, from apps/web.
const fontFile = (file: string) => path.join(process.cwd(), "assets/fonts", file);

async function fonts() {
  const [geistBold, interRegular, monoRegular] = await Promise.all([
    readFile(fontFile("Geist-Bold.ttf")),
    readFile(fontFile("Inter-Regular.woff")),
    readFile(fontFile("JetBrainsMono-Regular.woff")),
  ]);
  return [
    { name: "Geist", data: geistBold, weight: 700 as const, style: "normal" as const },
    { name: "Inter", data: interRegular, weight: 400 as const, style: "normal" as const },
    { name: "Mono", data: monoRegular, weight: 400 as const, style: "normal" as const },
  ];
}

const ink = "#131416";
const lime = "#C3EE4F";
const paper = "#ECEAE4";
const body = "#BDBAB2";
const muted = "#8F8C85";

function Logo() {
  return (
    <svg width="34" height="34" viewBox="0 0 30 30">
      <line x1="3" y1="27" x2="27" y2="3" stroke="#4A4C50" strokeWidth="1" />
      <line x1="3" y1="27" x2="27" y2="27" stroke="#4A4C50" strokeWidth="1" />
      <path d="M3 27 Q 27 27 27 3" fill="none" stroke={lime} strokeWidth="3" />
      <circle cx="3" cy="27" r="2.6" fill={paper} />
      <circle cx="27" cy="27" r="2.6" fill={paper} />
      <circle cx="27" cy="3" r="2.6" fill={paper} />
    </svg>
  );
}

function Card({ eyebrow, title, subtitle, picture }: { eyebrow?: string; title: string[]; subtitle: string; picture: string }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        background: ink,
        backgroundImage: "linear-gradient(#1D1F22 1px, transparent 1px), linear-gradient(90deg, #1D1F22 1px, transparent 1px)",
        backgroundSize: "48px 48px",
        padding: "60px 64px 52px",
        color: paper,
      }}
    >
      <div style={{ display: "flex", flex: 1, alignItems: "center" }}>
        <div style={{ display: "flex", flexDirection: "column", width: 560 }}>
          {eyebrow && <div style={{ fontFamily: "Mono", fontSize: 26, color: lime, marginBottom: 20 }}>{eyebrow}</div>}
          {title.map((line, i) => (
            <div
              key={i}
              style={{
                fontFamily: "Geist",
                fontWeight: 700,
                fontSize: 78,
                lineHeight: 1.02,
                letterSpacing: -3,
                color: i === 1 && !eyebrow ? lime : paper,
              }}
            >
              {line}
            </div>
          ))}
          <div style={{ fontFamily: "Inter", fontSize: 29, lineHeight: 1.4, color: body, marginTop: 26 }}>{subtitle}</div>
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginLeft: "auto",
            width: 500,
            height: 330,
            borderRadius: 18,
            border: "1px solid #26282C",
            background: "#121315",
          }}
        >
          <SketchPicture slug={picture} width={480} height={228} />
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center" }}>
        <Logo />
        <div style={{ fontFamily: "Geist", fontWeight: 700, fontSize: 30, marginLeft: 14 }}>{site.name}</div>
        {eyebrow && <div style={{ fontFamily: "Mono", fontSize: 20, color: muted, marginLeft: "auto" }}>{site.tagline}</div>}
      </div>
    </div>
  );
}

export async function sketchCard(slug: string) {
  const s = getSketch(slug);
  return new ImageResponse(
    <Card eyebrow={`Sketch ${s.number} · ${s.topic}`} title={[s.title]} subtitle={s.blurb} picture={slug} />,
    { ...ogSize, fonts: await fonts() },
  );
}

export async function homeCard() {
  return new ImageResponse(
    <Card
      title={["Don\u2019t just learn.", "Experiment."]}
      subtitle="Interactive machine learning sketches, with the from-scratch code running beside them."
      picture="gradient-descent"
    />,
    { ...ogSize, fonts: await fonts() },
  );
}
