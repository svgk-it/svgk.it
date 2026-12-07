import type { Metadata } from "next";
import { Footer } from "@/components/footer";
import { NewFilterLink } from "@/components/new-tag";
import { CategoryLinks, Shell, SidebarNav } from "@/components/shell";
import { getCategories, logos } from "@/lib/logos";
import { siteOgImage } from "@/lib/og";
import { site } from "@/lib/site";

const description = `A free JSON API with open CORS for ${logos.length} SVG brand logos: every logo with its categories, brand URL and light, dark and wordmark files. No key needed.`;

export const metadata: Metadata = {
  title: "Logo API: free JSON API for SVG brand logos",
  description,
  alternates: { canonical: "/docs" },
  openGraph: { title: `Logo API: free JSON API for SVG brand logos | ${site.name}`, url: "/docs", siteName: site.name, type: "website", description, images: [siteOgImage] },
  twitter: { card: "summary_large_image", title: `Logo API: free JSON API for SVG brand logos | ${site.name}`, description, images: [siteOgImage] },
};

const example = logos.find((l) => l.wordmark && typeof l.route === "object") ?? logos[0];

function Code({ children }: { children: React.ReactNode }) {
  return <code className="rounded-md bg-tile px-1.5 py-0.5 font-mono text-[13px] text-ink">{children}</code>;
}

function Endpoint({ path, children }: { path: string; children: React.ReactNode }) {
  return (
    <section className="rounded-[20px] p-2 shadow-raised">
      <h2 className="flex items-center gap-2 px-3 pb-3 pt-2 font-mono text-[13px]">
        <span className="rounded-full bg-ink px-2 py-0.5 font-sans text-[11px] font-medium text-paper">GET</span>
        <a href={path} className="truncate hover:underline">
          {path}
        </a>
      </h2>
      <div className="space-y-3 px-3 pb-2 text-[15px] leading-relaxed text-muted">{children}</div>
    </section>
  );
}

function Pre({ children }: { children: string }) {
  return <pre className="overflow-x-auto rounded-xl bg-tile p-4 font-mono text-xs leading-relaxed text-ink">{children}</pre>;
}

export default function ApiPage() {
  const sample = JSON.stringify(
    {
      ...example,
      route:
        typeof example.route === "string"
          ? `${site.url}${example.route}`
          : { light: `${site.url}${example.route.light}`, dark: `${site.url}${example.route.dark}` },
    },
    null,
    2,
  );
  return (
    <Shell
      title="API"
      footer={<Footer />}
      sidebar={
        <>
          <SidebarNav current="api" />
          <NewFilterLink dates={logos.flatMap((l) => (l.added || l.updated ? [{ added: l.added, updated: l.updated }] : []))} />
          <CategoryLinks categories={getCategories()} total={logos.length} />
        </>
      }
    >
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <h1 className="text-4xl font-semibold tracking-[-0.025em]">API</h1>
        <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted">
          A static, read-only JSON API at <span className="text-ink">{site.url}</span>. No key and no rate limit; the
          files are rebuilt on every deploy.
        </p>

        <div className="mt-10 space-y-4">
          <Endpoint path="/api/v1/logos.json">
            <p>Every logo. Filter by title or category on your side.</p>
            <Pre>{sample}</Pre>
            <p>
              <Code>route</Code> and <Code>wordmark</Code> are either a URL, or an object with <Code>light</Code> and{" "}
              <Code>dark</Code> URLs. The light file is for light backgrounds.
            </p>
            <p>
              Optional fields: <Code>aliases</Code> lists other or former names for a brand. <Code>added</Code> and{" "}
              <Code>updated</Code> are dates (YYYY-MM-DD). <Code>history</Code> lists earlier artwork, newest first,
              each with the date it was in use <Code>until</Code> and its own <Code>route</Code> and{" "}
              <Code>wordmark</Code>.
            </p>
          </Endpoint>

          <Endpoint path="/api/v1/categories.json">
            <p>Each category with its slug and number of logos.</p>
          </Endpoint>

          <Endpoint path="/library/{file}.svg">
            <p>The SVG files themselves, as referenced by the URLs above.</p>
          </Endpoint>
        </div>

        <h2 className="mt-12 flex items-center gap-2 text-[15px] font-medium">
          <span className="size-1.5 rounded-full bg-accent" aria-hidden /> Example
        </h2>
        <div className="mt-4">
          <Pre>{`const logos = await fetch("${site.url}/api/v1/logos.json").then((r) => r.json());
const github = logos.find((l) => l.id === "github");`}</Pre>
        </div>
      </div>
    </Shell>
  );
}
