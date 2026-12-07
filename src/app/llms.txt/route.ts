// llms.txt (https://llmstxt.org): a plain map of the site for AI assistants and answer engines.
import { getCategories, logos } from "@/lib/logos";
import { absoluteUrl, categoryPath, logoLabel, logoPath } from "@/lib/seo";
import { site } from "@/lib/site";

export const dynamic = "force-static";

export function GET() {
  const body = [
    `# ${site.name}`,
    "",
    `> ${site.description} ${logos.length} logos, MIT licensed code, open CORS JSON API.`,
    "",
    "Every logo has its own page with light and dark SVG files, the wordmark where there is one, the SVG code and a ready-to-paste <img> snippet. Files are linkable directly, for example https://svgk.it/library/github-dark.svg.",
    "",
    "## API",
    "",
    `- [All logos as JSON](${site.url}/api/v1/logos.json): id, title, categories, brand URL and absolute file URLs`,
    `- [Categories as JSON](${site.url}/api/v1/categories.json)`,
    `- [API docs](${absoluteUrl("/docs")})`,
    "",
    "## Categories",
    "",
    ...getCategories().map((c) => `- [${c.name} logos](${absoluteUrl(categoryPath(c.slug))}): ${c.count} logos`),
    "",
    "## Logos",
    "",
    ...logos.map(
      (l) => `- [${logoLabel(l)} logo](${absoluteUrl(logoPath(l))}): ${l.categories.join(", ")}${l.aliases?.length ? ` (also ${l.aliases.join(", ")})` : ""}`,
    ),
    "",
  ].join("\n");
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
