import type { Metadata } from "next";
import { Footer } from "@/components/footer";
import { NewFilterLink } from "@/components/new-tag";
import { CategoryLinks, Shell, SidebarNav } from "@/components/shell";
import { requestLogoUrl } from "@/lib/contribute";
import { getCategories, logos, sourceInfo } from "@/lib/logos";
import { siteOgImage } from "@/lib/og";
import { site } from "@/lib/site";

const description = `Where the ${logos.length} svgk.it logos come from, how you can use them, and how to add or fix a logo. Open source and MIT licensed.`;

export const metadata: Metadata = {
  title: "About the free SVG logo kit",
  description,
  alternates: { canonical: "/about" },
  openGraph: { title: `About the free SVG logo kit | ${site.name}`, url: "/about", siteName: site.name, type: "website", description, images: [siteOgImage] },
  twitter: { card: "summary_large_image", title: `About the free SVG logo kit | ${site.name}`, description, images: [siteOgImage] },
};

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="flex items-center gap-2 text-[15px] font-medium">
        <span className="size-1.5 rounded-full bg-accent" aria-hidden /> {title}
      </h2>
      <div className="mt-3 space-y-4">{children}</div>
    </section>
  );
}

export default function AboutPage() {
  return (
    <Shell
      title="About"
      footer={<Footer />}
      sidebar={
        <>
          <SidebarNav current="about" />
          <NewFilterLink dates={logos.flatMap((l) => (l.added || l.updated ? [{ added: l.added, updated: l.updated }] : []))} />
          <CategoryLinks categories={getCategories()} total={logos.length} />
        </>
      }
    >
      <div className="mx-auto max-w-2xl px-4 py-16 text-[15px] leading-relaxed text-muted sm:px-6 [&_a]:text-ink [&_a]:underline [&_a]:decoration-line [&_a]:underline-offset-4 [&_a:hover]:decoration-accent">
        <h1 className="text-4xl font-semibold tracking-[-0.025em] text-ink">About svgk.it</h1>
        <p className="mt-4">
          svgk.it is a free, open source kit of {logos.length} SVG logos for developers and designers. The code is MIT
          licensed{site.github ? <> and lives on <a href={site.github}>GitHub</a></> : null}.
        </p>

        <Section title="Where the logos come from">
          <p>
            The collection is imported from <a href={site.upstream}>svgl</a> by Pablo Hdez and its contributors, used
            under the MIT license. Thank you to everyone who has added a logo there. The current import is from commit{" "}
            <span className="font-mono text-ink">{sourceInfo.commit.slice(0, 7)}</span>.
          </p>
        </Section>

        <Section title="Using the logos">
          <p>
            Each logo is a trademark of its owner. The MIT license covers this site and the way the files are collected,
            not the brands themselves. Use a logo to refer to its product, don&apos;t change it in a way that suggests
            endorsement, and follow the brand guidelines linked on each logo where there are some.
          </p>
        </Section>

        {site.github && (
          <Section title="Contributing">
            <p>
              svgk.it is open source and grows through contributions. To get a logo added,{" "}
              <a href={requestLogoUrl()}>submit a request</a> with the brand&apos;s name and website. To add one
              yourself, put the SVG in <code className="font-mono text-ink">public/extra</code>, add an entry to{" "}
              <code className="font-mono text-ink">src/data/additions.json</code> and open a pull request; the{" "}
              <a href={`${site.github}/blob/main/CONTRIBUTING.md`}>contributing guide</a> has the details.
            </p>
            <p>
              Own a brand and want its logo changed or removed? <a href={`${site.github}/issues/new`}>Open an issue</a>{" "}
              and it will be handled quickly.
            </p>
          </Section>
        )}
      </div>
    </Shell>
  );
}
