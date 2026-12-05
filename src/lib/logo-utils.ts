// Types and helpers with no data import, so client components can use them without bundling the index.

export type Themed = { light: string; dark: string };
export type Asset = string | Themed;

export interface Logo {
  id: string;
  title: string;
  categories: string[];
  url: string;
  route: Asset;
  wordmark?: Asset;
  brandUrl?: string;
  /** Date the logo was added to svgk.it (YYYY-MM-DD). It shows a "new" tag for NEW_FOR_DAYS days. */
  added?: string;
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

export function isNewLogo(logo: Logo, now: number) {
  if (!logo.added) return false;
  const added = Date.parse(`${logo.added}T00:00:00Z`);
  if (Number.isNaN(added)) return false;
  const age = now - added;
  return age >= 0 && age < NEW_FOR_DAYS * 24 * 60 * 60 * 1000;
}
