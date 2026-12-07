// SEO helpers shared by the logo, category and sitemap routes. Server only (reads SVG files at build).
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { categorySlug, getCategories, isThemed, logos, resolveAsset, type Asset, type Logo } from "./logos";
import { site } from "./site";

export const logoPath = (logo: Pick<Logo, "id">) => `/logo/${logo.id}`;
export const categoryPath = (slug: string) => `/category/${slug}`;
export const absoluteUrl = (path: string) => `${site.url}${path === "/" ? "" : path}`;

// Some titles are shared by more than one logo ("Arc", "Acrobat Reader"). Give each a distinct label,
// so every page gets a unique <title> and <h1>.
const labels = new Map<string, string>();
{
  const byTitle = new Map<string, Logo[]>();
  for (const logo of logos) byTitle.set(logo.title, [...(byTitle.get(logo.title) ?? []), logo]);
  for (const [title, group] of byTitle) {
    if (group.length === 1) {
      labels.set(group[0].id, title);
      continue;
    }
    const hosts = group.map((l) => hostOf(l.url));
    const distinctHosts = new Set(hosts).size === group.length;
    group.forEach((l, i) => labels.set(l.id, distinctHosts ? `${title} (${hosts[i]})` : i === 0 ? title : `${title} (alternative ${i + 1})`));
  }
}

export function hostOf(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export const logoLabel = (logo: Logo) => labels.get(logo.id) ?? logo.title;

export function logoById(id: string) {
  return logos.find((l) => l.id === id);
}

/** Every file a logo has, with a human label, for the files list and the sitemap image entries. */
export function logoFiles(logo: Logo) {
  const files: { label: string; path: string }[] = [];
  const add = (asset: Asset | undefined, kind: string) => {
    if (!asset) return;
    if (isThemed(asset)) {
      files.push({ label: `${kind}, for light backgrounds`, path: asset.light });
      files.push({ label: `${kind}, for dark backgrounds`, path: asset.dark });
    } else files.push({ label: kind, path: asset });
  };
  add(logo.route, "Icon");
  add(logo.wordmark, "Wordmark");
  return files;
}

export function logoDescription(logo: Logo) {
  const alias = logo.aliases?.length ? ` (also known as ${logo.aliases.join(", ")})` : "";
  const extras = [isThemed(logo.route) || isThemed(logo.wordmark) ? "light and dark versions" : null, logo.wordmark ? "the wordmark" : null].filter(Boolean);
  return (
    `Free ${logoLabel(logo)}${alias} logo in SVG${extras.length ? `, with ${extras.join(" and ")}` : ""}. ` +
    `Copy it as SVG, React (TSX/JSX), a data URI or Tailwind CSS, or download PNG, WebP and a favicon pack.`
  );
}

/** Logos near this one in its primary category (wrapping), so each page links to a different set. */
export function relatedLogos(logo: Logo, limit = 12) {
  const pool = logos.filter((l) => l.categories.includes(logo.categories[0]));
  const i = pool.findIndex((l) => l.id === logo.id);
  const around: Logo[] = [];
  for (let k = 1; around.length < Math.min(limit, pool.length - 1); k++) {
    const after = pool[(i + k) % pool.length];
    const before = pool[(i - k + pool.length) % pool.length];
    for (const l of [after, before]) if (l.id !== logo.id && !around.includes(l) && around.length < limit) around.push(l);
  }
  return around;
}

export function neighbours(logo: Logo) {
  const i = logos.findIndex((l) => l.id === logo.id);
  return { prev: logos[(i - 1 + logos.length) % logos.length], next: logos[(i + 1) % logos.length] };
}

export function categoryBySlug(slug: string) {
  return getCategories().find((c) => c.slug === slug);
}

export function logosInCategory(slug: string) {
  return logos.filter((l) => l.categories.some((c) => categorySlug(c) === slug));
}

/** Last real change to a logo: its artwork update or the day it was added. Undefined for imported logos. */
export function logoLastModified(logo: Logo) {
  return logo.updated ?? logo.added;
}

/** The SVG source of a file in public/, read at build time. */
export function readSvg(path: string) {
  try {
    return readFileSync(join(process.cwd(), "public", path), "utf8");
  } catch {
    return null;
  }
}

/** The file to preview a logo with on a dark background (the site's own background). */
export const primaryFile = (logo: Logo) => resolveAsset(logo.route, "dark");
