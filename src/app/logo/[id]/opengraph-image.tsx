import { ImageResponse } from "next/og";
import { OgFrame, OgLogo, ogSize } from "@/lib/og";
import { isThemed, logos } from "@/lib/logos";
import { logoById, logoLabel, primaryFile, readSvg } from "@/lib/seo";

export const size = ogSize;
export const contentType = "image/png";
export const alt = "Logo preview on svgk.it";

export function generateStaticParams() {
  return logos.map((l) => ({ id: l.id }));
}

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const logo = logoById(id)!;
  const features = [
    logo.aliases?.length ? `Also ${logo.aliases.join(", ")}` : null,
    "SVG",
    isThemed(logo.route) ? "light and dark" : null,
    logo.wordmark ? "wordmark" : null,
    "React",
    "PNG",
  ].filter(Boolean);
  return new ImageResponse(
    (
      <OgFrame footer={`svgk.it/logo/${logo.id}`}>
        <OgLogo svg={readSvg(primaryFile(logo))} title={`${logoLabel(logo)} logo`} subtitle={`${features.join(" · ")}. Free, ready to paste.`} />
      </OgFrame>
    ),
    size,
  );
}
