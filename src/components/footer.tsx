import Link from "next/link";
import { site } from "@/lib/site";
import { CuteWord } from "./new-tag";

export function Footer() {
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
            <a href={site.upstream}>
              <CuteWord word="svgl" />
            </a>
            . Much love to them <span className="text-new">♥</span>
          </p>
          <p>svgk.it is MIT licensed.</p>
        </div>
      </div>
    </footer>
  );
}
