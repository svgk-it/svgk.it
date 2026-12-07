import type { MetadataRoute } from "next";
import { getCategories, logos } from "@/lib/logos";
import { absoluteUrl, categoryPath, logoFiles, logoLastModified, logoPath, logosInCategory } from "@/lib/seo";

export const dynamic = "force-static";

/** Latest real change among a set of logos, so lastModified only moves when content does. */
function latest(dates: (string | undefined)[]) {
  return dates.filter(Boolean).sort().at(-1);
}

export default function sitemap(): MetadataRoute.Sitemap {
  const siteChanged = latest(logos.map(logoLastModified));
  return [
    { url: absoluteUrl("/"), lastModified: siteChanged, changeFrequency: "daily", priority: 1 },
    { url: absoluteUrl("/docs"), changeFrequency: "monthly", priority: 0.6 },
    { url: absoluteUrl("/about"), changeFrequency: "monthly", priority: 0.4 },
    ...getCategories().map((c) => ({
      url: absoluteUrl(categoryPath(c.slug)),
      lastModified: latest(logosInCategory(c.slug).map(logoLastModified)),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...logos.map((l) => ({
      url: absoluteUrl(logoPath(l)),
      lastModified: logoLastModified(l),
      changeFrequency: "monthly" as const,
      priority: 0.7,
      images: logoFiles(l).map((f) => absoluteUrl(f.path)),
    })),
  ];
}
