import type { Metadata } from "next";
import { Footer } from "@/components/footer";
import { Gallery } from "@/components/gallery";
import { JsonLd } from "@/components/json-ld";
import { getCategories, logos } from "@/lib/logos";
import { absoluteUrl, categoryPath } from "@/lib/seo";
import { site } from "@/lib/site";

const description = `${logos.length} free SVG brand logos for developers. Light and dark versions, wordmarks, and copy as SVG, React, data URI, Tailwind CSS or PNG. Open source, with a JSON API.`;

export const metadata: Metadata = {
  title: { absolute: `${site.name}: ${logos.length} free SVG brand logos for developers` },
  description,
  alternates: { canonical: "/" },
  openGraph: { title: site.name, description, url: "/", siteName: site.name, type: "website", locale: "en_GB" },
  twitter: { card: "summary_large_image", title: site.name, description },
};

export default function Home() {
  const categories = getCategories();
  return (
    <>
      <JsonLd
        data={{
          "@graph": [
            {
              "@type": "WebSite",
              "@id": `${site.url}/#website`,
              name: site.name,
              alternateName: "svgkit",
              url: site.url,
              description,
              inLanguage: "en",
              potentialAction: {
                "@type": "SearchAction",
                target: { "@type": "EntryPoint", urlTemplate: `${site.url}/?q={search_term_string}` },
                "query-input": "required name=search_term_string",
              },
            },
            {
              "@type": "Organization",
              "@id": `${site.url}/#organization`,
              name: site.name,
              url: site.url,
              logo: `${site.url}/apple-icon.png`,
              sameAs: [site.github].filter(Boolean),
            },
            {
              "@type": "Dataset",
              name: `${site.name} SVG logo collection`,
              description: `A collection of ${logos.length} brand logos in SVG, with categories and light and dark variants, available as JSON.`,
              url: site.url,
              isAccessibleForFree: true,
              creator: { "@id": `${site.url}/#organization` },
              keywords: categories.map((c) => c.name),
              distribution: [
                { "@type": "DataDownload", encodingFormat: "application/json", contentUrl: `${site.url}/api/v1/logos.json` },
                { "@type": "DataDownload", encodingFormat: "application/json", contentUrl: `${site.url}/api/v1/categories.json` },
              ],
              hasPart: categories.map((c) => ({ "@type": "CollectionPage", name: `${c.name} logos`, url: absoluteUrl(categoryPath(c.slug)) })),
            },
          ],
        }}
      />
      <Gallery logos={logos} categories={categories} footer={<Footer />} />
    </>
  );
}
