// Types and helpers with no data import, so client components can use them without bundling the index.

export type Themed = { light: string; dark: string };
export type Asset = string | Themed;

export interface Logo {
  id: string;
  title: string;
  /** Other names for the brand (for example a former name after a rebrand), used in search and SEO. */
  aliases?: string[];
  categories: string[];
  url: string;
  route: Asset;
  wordmark?: Asset;
  brandUrl?: string;
  /** Date the logo was added to svgk.it (YYYY-MM-DD). It shows a "new" tag for NEW_FOR_DAYS days. */
  added?: string;
  /** Date the brand's artwork last changed on svgk.it (YYYY-MM-DD). It shows an "updated" tag for NEW_FOR_DAYS days. */
  updated?: string;
  /** Earlier artwork, newest first. Kept when a brand changes its logo. */
  history?: LogoVersion[];
}

/** An earlier version of a logo, in use until the date it was replaced. */
export interface LogoVersion {
  until: string;
  route: Asset;
  wordmark?: Asset;
}

export type Category = { name: string; slug: string; count: number };

export function categorySlug(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

/** Pick the file for a background. "light" files are for light backgrounds. */
export function resolveAsset(asset: Asset, background: "light" | "dark") {
  return typeof asset === "string" ? asset : asset[background];
}

export function isThemed(asset?: Asset): asset is Themed {
  return typeof asset === "object" && asset !== null;
}

/** Gallery filter value (?c=new) for logos that still show the "new" tag. */
export const NEW_SLUG = "new";

/** How long a logo shows the "new" tag after its `added` date. */
export const NEW_FOR_DAYS = 7;

function isRecent(date: string | undefined, now: number) {
  if (!date) return false;
  const time = Date.parse(`${date}T00:00:00Z`);
  if (Number.isNaN(time)) return false;
  const age = now - time;
  return age >= 0 && age < NEW_FOR_DAYS * 24 * 60 * 60 * 1000;
}

export function isNewLogo(logo: Logo, now: number) {
  return isRecent(logo.added, now);
}

/** A logo whose artwork changed recently. A logo that is still new shows "new" instead. */
export function isUpdatedLogo(logo: Logo, now: number) {
  return !isNewLogo(logo, now) && isRecent(logo.updated, now);
}

/** New or updated: the logos the sidebar "new" filter lists. */
export function isFreshLogo(logo: Pick<Logo, "added" | "updated">, now: number) {
  return isRecent(logo.added, now) || isRecent(logo.updated, now);
}

/** "2026-12-05" → "5 Dec 2026", independent of the visitor's time zone. */
export function formatDate(date: string) {
  const d = new Date(`${date}T00:00:00Z`);
  return Number.isNaN(d.getTime()) ? date : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}
