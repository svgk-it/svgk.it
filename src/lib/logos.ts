// Server-side data access. Client components import from ./logo-utils instead.
import additions from "@/data/additions.json";
import imported from "@/data/logos.json";
import source from "@/data/source.json";
import { categorySlug, type Category, type Logo } from "./logo-utils";

export * from "./logo-utils";

// logos.json is generated from svgl by `pnpm import:svgl` and overwritten on each import.
// additions.json holds logos contributed to svgk.it directly (files in public/extra); it is never overwritten.
// An addition with the same id as an imported logo replaces it.
const extra = additions as Logo[];
const extraIds = new Set(extra.map((l) => l.id));

export const logos: Logo[] = [...(imported as Logo[]).filter((l) => !extraIds.has(l.id)), ...extra].sort((a, b) =>
  a.title.localeCompare(b.title, "en", { sensitivity: "base" }),
);
export const sourceInfo = source;

export function getCategories(): Category[] {
  const counts = new Map<string, number>();
  for (const logo of logos) for (const c of logo.categories) counts.set(c, (counts.get(c) ?? 0) + 1);
  return [...counts.entries()]
    .map(([name, count]) => ({ name, slug: categorySlug(name), count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}
