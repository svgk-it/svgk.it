import { ImageResponse } from "next/og";
import { OgFrame, ogSize } from "@/lib/og";
import { logos, resolveAsset } from "@/lib/logos";
import { readSvg } from "@/lib/seo";

export const dynamic = "force-static";
export const size = ogSize;
export const contentType = "image/png";
export const alt = "svgk.it: free SVG brand logos for developers";

// A few well-known logos for the strip; any that are missing are skipped.
const SHOWCASE = ["github", "vercel", "react", "figma", "stripe", "openai", "tailwindcss", "nextjs", "discord", "notion"];

export default function Image() {
  const strip = SHOWCASE.map((id) => logos.find((l) => l.id === id))
    .filter((l) => l !== undefined)
    .map((l) => readSvg(resolveAsset(l.route, "dark")))
    .filter((svg): svg is string => svg !== null)
    .slice(0, 8);
  return new ImageResponse(
    (
      <OgFrame footer="Open source · JSON API · svgk.it">
        <div style={{ display: "flex", flexDirection: "column", width: "100%" }}>
          <div style={{ display: "flex", fontSize: 84, fontWeight: 700, letterSpacing: -3, lineHeight: 1.05 }}>{logos.length} brand logos,</div>
          <div style={{ display: "flex", fontSize: 84, fontWeight: 700, letterSpacing: -3, lineHeight: 1.05 }}>ready to paste</div>
          <div style={{ display: "flex", gap: 18, marginTop: 44 }}>
            {strip.map((svg, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 104, height: 104, borderRadius: 24, background: "#161616", border: "2px solid #262626" }}>
                {/* eslint-disable-next-line jsx-a11y/alt-text */}
                <img src={`data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`} width={52} height={52} style={{ objectFit: "contain" }} />
              </div>
            ))}
          </div>
        </div>
      </OgFrame>
    ),
    size,
  );
}
