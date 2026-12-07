import { ImageResponse } from "next/og";
import { OgFrame, ogSize } from "@/lib/og";
import { getCategories, resolveAsset } from "@/lib/logos";
import { categoryBySlug, logosInCategory, readSvg } from "@/lib/seo";

export const size = ogSize;
export const contentType = "image/png";
export const alt = "Logo category on svgk.it";

export function generateStaticParams() {
  return getCategories().map((c) => ({ slug: c.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = categoryBySlug(slug)!;
  const strip = logosInCategory(slug)
    .map((l) => readSvg(resolveAsset(l.route, "dark")))
    .filter((svg): svg is string => svg !== null)
    .slice(0, 8);
  return new ImageResponse(
    (
      <OgFrame footer={`svgk.it/category/${slug}`}>
        <div style={{ display: "flex", flexDirection: "column", width: "100%" }}>
          <div style={{ display: "flex", fontSize: 84, letterSpacing: -3, lineHeight: 1.05 }}>{category.name} logos</div>
          <div style={{ display: "flex", marginTop: 16, fontSize: 32, color: "#8f8f8f" }}>{category.count} free SVG logos, ready to paste</div>
          <div style={{ display: "flex", gap: 18, marginTop: 40 }}>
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
