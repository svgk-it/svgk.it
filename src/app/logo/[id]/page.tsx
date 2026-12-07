import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LuArrowLeft, LuArrowRight, LuArrowUpRight, LuBookOpen, LuDownload } from "react-icons/lu";
import { Footer } from "@/components/footer";
import { JsonLd } from "@/components/json-ld";
import { LogoTile } from "@/components/logo-tile";
import { NewFilterLink } from "@/components/new-tag";
import { CategoryLinks, Shell, SidebarNav } from "@/components/shell";
import { categorySlug, formatDate, getCategories, isThemed, logos, resolveAsset, type Asset } from "@/lib/logos";
import {
  absoluteUrl,
  categoryPath,
  hostOf,
  logoById,
  logoDescription,
  logoFiles,
  logoLabel,
  logoPath,
  neighbours,
  primaryFile,
  readSvg,
  relatedLogos,
} from "@/lib/seo";
import { site } from "@/lib/site";
import { OpenKit } from "./open-kit";

export const dynamicParams = false;

export function generateStaticParams() {
  return logos.map((l) => ({ id: l.id }));
}

export async function generateMetadata({ params }: PageProps<"/logo/[id]">): Promise<Metadata> {
  const { id } = await params;
  const logo = logoById(id);
  if (!logo) return {};
  const label = logoLabel(logo);
  const title = `${label} logo SVG`;
  const description = logoDescription(logo);
  return {
    title,
    description,
    keywords: [
      `${logo.title} logo`,
      `${logo.title} svg`,
      `${logo.title} icon`,
      `${logo.title} logo png`,
      `${logo.title} vector`,
      ...(logo.aliases ?? []).flatMap((a) => [`${a} logo`, `${a} svg`, `${a} icon`, `${a} logo png`, `${a} vector`]),
      ...logo.categories,
    ],
    alternates: { canonical: logoPath(logo) },
    openGraph: { title: `${title} | ${site.name}`, description, url: logoPath(logo), type: "article" },
    twitter: { card: "summary_large_image", title: `${title} | ${site.name}`, description },
  };
}

/** SVG source shown on the page; long files are cut, with a link to the full file. */
const MAX_SOURCE = 6000;

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-12">
      <h2 className="mb-4 flex items-center gap-2 text-[15px] font-medium">
        <span className="size-1.5 rounded-full bg-accent" aria-hidden /> {title}
      </h2>
      {children}
    </section>
  );
}

function Preview({ asset, background, alt }: { asset: Asset; background: "light" | "dark"; alt: string }) {
  return (
    <figure className="rounded-[20px] p-2 shadow-raised">
      <div className={`dots grid aspect-[16/10] place-items-center rounded-xl ${background === "light" ? "bg-swatch-light" : "bg-swatch-dark"}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={resolveAsset(asset, background)} alt={alt} className="max-h-[45%] max-w-[70%] object-contain" />
      </div>
      <figcaption className="px-2 pb-1 pt-2.5 text-[13px] text-muted">On a {background} background</figcaption>
    </figure>
  );
}

export default async function LogoPage({ params }: PageProps<"/logo/[id]">) {
  const { id } = await params;
  const logo = logoById(id);
  if (!logo) notFound();

  const label = logoLabel(logo);
  const files = logoFiles(logo);
  const main = primaryFile(logo);
  const source = readSvg(main);
  const related = relatedLogos(logo);
  const { prev, next } = neighbours(logo);
  const primaryCategory = logo.categories[0];
  const themed = isThemed(logo.route);
  const snippet = `<img src="${site.url}${main}" alt="${logo.title} logo" width="48" height="48" />`;

  return (
    <Shell
      title={`${label} logo`}
      footer={<Footer />}
      sidebar={
        <>
          <SidebarNav current="logos" />
          <NewFilterLink dates={logos.flatMap((l) => (l.added || l.updated ? [{ added: l.added, updated: l.updated }] : []))} />
          <CategoryLinks categories={getCategories()} total={logos.length} />
        </>
      }
    >
      <JsonLd
        data={{
          "@graph": [
            {
              "@type": "ImageObject",
              "@id": `${absoluteUrl(logoPath(logo))}#logo`,
              name: `${label} logo`,
              description: logoDescription(logo),
              contentUrl: `${site.url}${main}`,
              url: absoluteUrl(logoPath(logo)),
              encodingFormat: "image/svg+xml",
              thumbnailUrl: absoluteUrl(`${logoPath(logo)}/opengraph-image`),
              keywords: [logo.title, ...(logo.aliases ?? []), ...logo.categories].join(", "),
              about: { "@type": "Brand", name: logo.title, ...(logo.aliases?.length ? { alternateName: logo.aliases } : {}), url: logo.url },
              acquireLicensePage: logo.brandUrl ?? absoluteUrl("/about"),
              copyrightNotice: `${logo.title} is a trademark of its owner.`,
              creditText: logo.title,
              isAccessibleForFree: true,
              ...(logo.updated ? { dateModified: logo.updated } : {}),
              ...(logo.added ? { datePublished: logo.added } : {}),
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Logos", item: site.url },
                { "@type": "ListItem", position: 2, name: primaryCategory, item: absoluteUrl(categoryPath(categorySlug(primaryCategory))) },
                { "@type": "ListItem", position: 3, name: `${label} logo`, item: absoluteUrl(logoPath(logo)) },
              ],
            },
          ],
        }}
      />

      <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <nav aria-label="Breadcrumb" className="text-[13px] text-muted">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link href="/" className="hover:text-ink">
                Logos
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li>
              <Link href={categoryPath(categorySlug(primaryCategory))} className="hover:text-ink">
                {primaryCategory}
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li className="text-ink" aria-current="page">
              {label}
            </li>
          </ol>
        </nav>

        <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-center">
          <div className="dots grid size-24 shrink-0 place-items-center rounded-[20px] bg-tile shadow-raised">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={main} alt={`${logo.title} logo`} width={48} height={48} className="size-12 object-contain" />
          </div>
          <div className="min-w-0">
            <h1 className="text-3xl font-semibold tracking-[-0.025em] sm:text-4xl">{label} logo</h1>
            <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-muted">{logoDescription(logo)}</p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          <OpenKit logo={logo} />
          <a
            href={main}
            download
            className="flex h-10 items-center gap-2 rounded-full bg-tile px-5 text-sm font-medium transition-colors hover:bg-tile-hover"
          >
            <LuDownload className="size-4" /> Download SVG
          </a>
          <a
            href={logo.url}
            target="_blank"
            rel="noopener"
            className="flex h-10 items-center gap-2 rounded-full bg-tile px-5 text-sm font-medium transition-colors hover:bg-tile-hover"
          >
            {hostOf(logo.url)} <LuArrowUpRight className="size-4 text-muted" />
          </a>
          {logo.brandUrl && (
            <a
              href={logo.brandUrl}
              target="_blank"
              rel="noopener"
              className="flex h-10 items-center gap-2 rounded-full bg-tile px-5 text-sm font-medium transition-colors hover:bg-tile-hover"
            >
              <LuBookOpen className="size-4" /> Brand guidelines
            </a>
          )}
        </div>

        <Section title="Preview">
          <div className="grid gap-3 sm:grid-cols-2">
            <Preview asset={logo.route} background="light" alt={`${logo.title} logo${themed ? " for light backgrounds" : ""}`} />
            <Preview asset={logo.route} background="dark" alt={`${logo.title} logo${themed ? " for dark backgrounds" : ""}`} />
            {logo.wordmark && (
              <>
                <Preview asset={logo.wordmark} background="light" alt={`${logo.title} wordmark${isThemed(logo.wordmark) ? " for light backgrounds" : ""}`} />
                <Preview asset={logo.wordmark} background="dark" alt={`${logo.title} wordmark${isThemed(logo.wordmark) ? " for dark backgrounds" : ""}`} />
              </>
            )}
          </div>
        </Section>

        <Section title="Files">
          <ul className="divide-y divide-line overflow-hidden rounded-[20px] shadow-raised">
            {files.map((f) => (
              <li key={f.path} className="flex items-center gap-3 px-4 py-3 text-sm">
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">{f.label}</span>
                  <span className="block truncate font-mono text-xs text-muted">
                    {site.url}
                    {f.path}
                  </span>
                </span>
                <a href={f.path} download className="flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-tile px-3 text-[13px] hover:bg-tile-hover">
                  <LuDownload className="size-3.5" /> SVG
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[13px] text-muted">
            The same files are in the <Link href="/docs" className="text-ink underline underline-offset-4">JSON API</Link>, with open CORS.
          </p>
        </Section>

        <Section title={`How to use the ${logo.title} logo`}>
          <div className="space-y-3 text-[15px] leading-relaxed text-muted">
            <p>Link the file straight from svgk.it in HTML or Markdown:</p>
            <pre className="overflow-x-auto rounded-xl bg-tile p-4 font-mono text-xs leading-relaxed text-ink">{snippet}</pre>
            <p>
              For a React component, a CSS mask, a Tailwind CSS utility, a one-colour version or PNG and favicon files, use{" "}
              <span className="text-ink">Copy and export</span> above.
              {themed && " The icon has separate files for light and dark backgrounds, so pick the one that matches your page."}
            </p>
            <p>
              {logo.title} is a trademark of its owner. Use the logo to refer to {logo.title} and follow the brand&apos;s
              guidelines{logo.brandUrl ? <> (<a href={logo.brandUrl} className="text-ink underline underline-offset-4">linked above</a>)</> : null}.
            </p>
          </div>
        </Section>

        {source && (
          <Section title="SVG code">
            <pre className="max-h-96 overflow-auto rounded-xl bg-tile p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap break-all text-ink">
              {source.length > MAX_SOURCE ? `${source.slice(0, MAX_SOURCE)}…` : source}
            </pre>
            {source.length > MAX_SOURCE && (
              <p className="mt-3 text-[13px] text-muted">
                The file is {Math.round(source.length / 1024)} KB. <a href={main} className="text-ink underline underline-offset-4">Open the full SVG</a>.
              </p>
            )}
          </Section>
        )}

        {logo.history && logo.history.length > 0 && (
          <Section title="Earlier versions">
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {logo.history.map((v) => (
                <li key={v.until} className="rounded-[20px] p-2 shadow-raised">
                  <div className="dots grid aspect-[4/3] place-items-center rounded-xl bg-tile">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={resolveAsset(v.route, "dark")} alt={`${logo.title} logo used until ${formatDate(v.until)}`} loading="lazy" className="size-11 object-contain" />
                  </div>
                  <p className="px-1.5 pb-1 pt-2.5 text-xs text-muted">Until {formatDate(v.until)}</p>
                </li>
              ))}
            </ul>
          </Section>
        )}

        <Section title="Categories">
          <ul className="flex flex-wrap gap-1.5">
            {logo.categories.map((c) => (
              <li key={c}>
                <Link href={categoryPath(categorySlug(c))} className="flex h-8 items-center rounded-full bg-tile px-3 text-[13px] text-muted hover:text-ink">
                  {c} logos
                </Link>
              </li>
            ))}
          </ul>
        </Section>

        {related.length > 0 && (
          <Section title={`Logos like ${logo.title}`}>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {related.map((l) => (
                <li key={l.id}>
                  <LogoTile logo={l} />
                </li>
              ))}
            </ul>
          </Section>
        )}

        <nav aria-label="More logos" className="mt-12 flex justify-between gap-3 border-t border-line pt-6 text-sm">
          <Link href={logoPath(prev)} className="flex min-w-0 items-center gap-2 text-muted hover:text-ink">
            <LuArrowLeft className="size-4 shrink-0" /> <span className="truncate">{prev.title} logo</span>
          </Link>
          <Link href={logoPath(next)} className="flex min-w-0 items-center gap-2 text-muted hover:text-ink">
            <span className="truncate">{next.title} logo</span> <LuArrowRight className="size-4 shrink-0" />
          </Link>
        </nav>
      </article>
    </Shell>
  );
}
