// Shared artwork for the generated Open Graph images, in the site's own dark palette.
import type { ReactNode } from "react";

export const ogSize = { width: 1200, height: 630 };

/** The site-wide card (app/opengraph-image.tsx), for pages that set openGraph and so lose the inherited image. */
export const siteOgImage = { url: "/opengraph-image", width: 1200, height: 630, type: "image/png", alt: "svgk.it: free SVG brand logos for developers" };

const C = { paper: "#0a0a0a", tile: "#161616", line: "#262626", ink: "#ededed", muted: "#8f8f8f", accent: "#ff6b5f" };

function Mark({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32">
      <rect width="32" height="32" rx="8" fill={C.tile} />
      <path d="M20.5 10.2c-1.6-2-8.6-2.5-9 1.9-.4 4.4 9.6 3 9.2 7.9-.4 4.3-7.6 4.1-9.7 1.8" fill="none" stroke={C.ink} strokeWidth="2.8" strokeLinecap="round" />
      <circle cx="24.3" cy="23" r="2.3" fill={C.accent} />
    </svg>
  );
}

export function OgFrame({ children, footer }: { children: ReactNode; footer: string }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        background: C.paper,
        backgroundImage: `radial-gradient(${C.line} 1.5px, transparent 1.5px)`,
        backgroundSize: "28px 28px",
        color: C.ink,
        padding: 64,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 34, fontWeight: 700 }}>
        <Mark size={48} />
        <span style={{ display: "flex" }}>
          svgk<span style={{ color: C.accent }}>.</span>it
        </span>
        <span style={{ fontSize: 24, fontWeight: 400, color: C.muted, marginLeft: 6 }}>logo kit</span>
      </div>
      <div style={{ display: "flex", flex: 1, alignItems: "center" }}>{children}</div>
      <div style={{ display: "flex", fontSize: 24, color: C.muted }}>{footer}</div>
    </div>
  );
}

export function OgLogo({ svg, title, subtitle }: { svg: string | null; title: string; subtitle: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 56, width: "100%" }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: 300,
          height: 300,
          flexShrink: 0,
          borderRadius: 48,
          background: C.tile,
          border: `2px solid ${C.line}`,
        }}
      >
        {svg ? (
          // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
          <img src={`data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`} width={168} height={168} style={{ objectFit: "contain" }} />
        ) : (
          <span style={{ fontSize: 120, fontWeight: 700 }}>{title.slice(0, 1)}</span>
        )}
      </div>
      <div style={{ display: "flex", flexDirection: "column", minWidth: 0, flex: 1 }}>
        <div style={{ display: "flex", fontSize: title.length > 22 ? 60 : 76, fontWeight: 700, letterSpacing: -2, lineHeight: 1.05 }}>{title}</div>
        <div style={{ display: "flex", marginTop: 20, fontSize: 30, color: C.muted, lineHeight: 1.35 }}>{subtitle}</div>
      </div>
    </div>
  );
}
