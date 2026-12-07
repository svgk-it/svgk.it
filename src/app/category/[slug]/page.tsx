import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Footer } from "@/components/footer";
import { JsonLd } from "@/components/json-ld";
import { LogoTile } from "@/components/logo-tile";
import { NewFilterLink } from "@/components/new-tag";
import { CategoryLinks, Shell, SidebarNav } from "@/components/shell";
import { getCategories, logos } from "@/lib/logos";
import { absoluteUrl, categoryBySlug, categoryPath, logoLabel, logoPath, logosInCategory } from "@/lib/seo";
import { site } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return getCategories().map((c) => ({ slug: c.slug }));
}

function describe(name: string, count: number, sample: string[]) {
  return `${count} free ${name} logos in SVG, including ${sample.join(", ")}. Light and dark versions, wordmarks, and one-click copy as SVG, React or PNG.`;
}

export async function generateMetadata({ params }: PageProps<"/category/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const category = categoryBySlug(slug);
  if (!category) return {};
  const members = logosInCategory(slug);
  const title = `${category.name} logos SVG`;
  const description = describe(category.name, category.count, members.slice(0, 5).map((l) => l.title));
  return {
    title,
    description,
    alternates: { canonical: categoryPath(slug) },
    openGraph: { title: `${title} | ${site.name}`, description, url: categoryPath(slug) },
    twitter: { card: "summary_large_image", title: `${title} | ${site.name}`, description },
  };
}

export default async function CategoryPage({ params }: PageProps<"/category/[slug]">) {
  const { slug } = await params;
  const category = categoryBySlug(slug);
  if (!category) notFound();
  const members = logosInCategory(slug);
  const others = getCategories().filter((c) => c.slug !== slug);

  return (
    <Shell
      title={`${category.name} logos`}
      footer={<Footer />}
      sidebar={
        <>
          <SidebarNav current="logos" />
          <NewFilterLink dates={logos.flatMap((l) => (l.added || l.updated ? [{ added: l.added, updated: l.updated }] : []))} />
          <CategoryLinks categories={getCategories()} total={logos.length} active={slug} />
        </>
      }
    >
      <JsonLd
        data={{
          "@graph": [
            {
              "@type": "CollectionPage",
              name: `${category.name} logos`,
              url: absoluteUrl(categoryPath(slug)),
              isPartOf: { "@type": "WebSite", name: site.name, url: site.url },
              mainEntity: {
                "@type": "ItemList",
                numberOfItems: members.length,
                itemListElement: members.map((l, i) => ({ "@type": "ListItem", position: i + 1, url: absoluteUrl(logoPath(l)), name: `${logoLabel(l)} logo` })),
              },
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Logos", item: site.url },
                { "@type": "ListItem", position: 2, name: `${category.name} logos`, item: absoluteUrl(categoryPath(slug)) },
              ],
            },
          ],
        }}
      />

      <section className="mx-auto max-w-6xl px-4 pb-20 pt-12 sm:px-6">
        <nav aria-label="Breadcrumb" className="text-[13px] text-muted">
          <Link href="/" className="hover:text-ink">
            Logos
          </Link>{" "}
          / <span className="text-ink">{category.name}</span>
        </nav>
        <h1 className="mt-6 text-3xl font-semibold tracking-[-0.025em] sm:text-4xl">{category.name} logos</h1>
        <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-muted">
          {describe(category.name, category.count, members.slice(0, 5).map((l) => l.title))} Open a logo to see every file,
          the SVG code and the export options, or{" "}
          <Link href={`/?c=${slug}`} className="text-ink underline underline-offset-4">
            search {category.name} logos
          </Link>{" "}
          in the gallery.
        </p>

        <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
          {members.map((l) => (
            <li key={l.id}>
              <LogoTile logo={l} label={logoLabel(l)} />
            </li>
          ))}
        </ul>

        <h2 className="mt-14 flex items-center gap-2 text-[15px] font-medium">
          <span className="size-1.5 rounded-full bg-accent" aria-hidden /> More categories
        </h2>
        <ul className="mt-4 flex flex-wrap gap-1.5">
          {others.map((c) => (
            <li key={c.slug}>
              <Link href={categoryPath(c.slug)} className="flex h-8 items-center gap-1.5 rounded-full bg-tile px-3 text-[13px] text-muted hover:text-ink">
                {c.name} <span className="text-[11px] opacity-60">{c.count}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </Shell>
  );
}
