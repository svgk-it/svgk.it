import type { CSSProperties } from "react";
import Link from "next/link";
import { site } from "@/lib/site";

export function Footer({ commit }: { commit: string }) {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 text-[13px] text-muted sm:px-6 md:flex-row md:justify-between">
        <p className="max-w-md">
          Logos are trademarks of their owners. Use them to refer to those products and follow each brand&apos;s
          guidelines.
        </p>
        <div className="flex flex-col gap-1 md:items-end">
          <nav className="flex gap-4 lg:hidden">
            <Link href="/docs" className="hover:text-ink">
              API
            </Link>
            <Link href="/about" className="hover:text-ink">
              About
            </Link>
          </nav>
          <p>
            Heavily inspired by{" "}
            <a href={site.upstream} className="cute-text" aria-label="svgl">
              {"svgl".split("").map((ch, i) => (
                <span key={i} aria-hidden style={{ "--i": i } as CSSProperties}>
                  {ch}
                </span>
              ))}
            </a>
            . Much love to them <span className="text-new">♥</span>
          </p>
          <p>
            Collection from{" "}
            <a href={site.upstream} className="text-ink hover:underline">
              svgl
            </a>{" "}
            (MIT) at <span className="font-mono">{commit.slice(0, 7)}</span>. svgk.it is MIT licensed.
          </p>
        </div>
      </div>
    </footer>
  );
}
