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
