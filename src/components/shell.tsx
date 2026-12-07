// App frame: fixed sidebar on large screens, sticky top bar, content, footer.
// No hooks, so it renders from both server pages and the client gallery.
import Link from "next/link";
import type { ReactNode } from "react";
import { LuBraces, LuGithub, LuInfo, LuLayoutGrid, LuPlus, LuSearch } from "react-icons/lu";
import { requestLogoUrl } from "@/lib/contribute";
import type { Category } from "@/lib/logo-utils";
import { site } from "@/lib/site";
import { RepoLink } from "./repo-link";

type Page = "logos" | "api" | "about";

/** The svgk.it mark (same artwork as app/icon.svg), on a raised tile so it shows on the page background. */
export function Mark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={`shrink-0 rounded-[7px] shadow-raised ${className}`}>
      <rect width="32" height="32" rx="8" className="fill-tile" />
      <path
        d="M20.5 10.2c-1.6-2-8.6-2.5-9 1.9-.4 4.4 9.6 3 9.2 7.9-.4 4.3-7.6 4.1-9.7 1.8"
        fill="none"
        className="stroke-ink"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <circle cx="24.3" cy="23" r="2.3" className="fill-accent" />
    </svg>
  );
}

export function Brand({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap ${className}`}>
      <Mark className="mr-0.5 size-[22px]" />
      <span className="text-[15px] font-semibold tracking-tight">
        svgk<span className="text-accent">.</span>it
      </span>
      <span className="hidden text-xs text-muted sm:inline lg:inline">logo kit</span>
    </Link>
  );
}

export function Shell({
  title,
  sidebar,
  topbar,
  footer,
  children,
}: {
  title: string;
  sidebar: ReactNode;
  topbar?: ReactNode;
  footer: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="lg:pl-60">
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col border-r border-line lg:flex">
        <Brand className="px-6 pb-5 pt-[18px]" />
        <div className="flex-1 overflow-y-auto overscroll-contain px-3 pb-8">{sidebar}</div>
      </aside>

      <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-line bg-paper/85 px-4 backdrop-blur sm:px-6">
        <Brand className="lg:hidden" />
        <span className="hidden text-sm font-medium lg:block">{title}</span>
        <div className="ml-auto flex min-w-0 items-center gap-2">
          {topbar ?? (
            <Link
              href="/"
              className="flex h-9 items-center gap-2 rounded-full bg-tile pl-3 pr-4 text-sm text-muted transition-colors hover:text-ink"
            >
              <LuSearch className="size-4" /> Search logos
            </Link>
          )}
          {site.github && (
            <a
              href={site.github}
              target="_blank"
              rel="noreferrer"
              aria-label="Source on GitHub"
              className="grid size-9 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-tile hover:text-ink"
            >
              <LuGithub className="size-4" />
            </a>
          )}
        </div>
      </header>

      <main className="min-h-[calc(100dvh-3.5rem)]">{children}</main>
      {footer}
    </div>
  );
}

export function SidebarNav({ current }: { current: Page }) {
  const items = [
    { page: "logos" as const, href: "/", label: "Logos", icon: LuLayoutGrid },
    { page: "api" as const, href: "/docs", label: "API", icon: LuBraces },
    { page: "about" as const, href: "/about", label: "About", icon: LuInfo },
  ];
  return (
    <ul className="mb-6 space-y-0.5">
      {items.map(({ page, href, label, icon: Icon }) => (
        <li key={page}>
          <Link
            href={href}
            aria-current={current === page ? "page" : undefined}
            className={`flex h-8 items-center gap-2.5 rounded-lg px-3 text-[13px] transition-colors ${
              current === page ? "bg-tile text-ink" : "text-muted hover:bg-tile hover:text-ink"
            }`}
          >
            <Icon className="size-3.5" />
            {label}
          </Link>
        </li>
      ))}
      <li>
        <RepoLink
          href={requestLogoUrl()}
          className="flex h-8 items-center gap-2.5 rounded-lg px-3 text-[13px] text-muted transition-colors hover:bg-tile hover:text-ink"
        >
          <LuPlus className="size-3.5" />
          Submit a logo
          <span className="ml-auto size-1.5 rounded-full bg-accent" aria-hidden />
        </RepoLink>
      </li>
    </ul>
  );
}

export function SidebarHeading({ label, count }: { label: string; count?: number }) {
  return (
    <div className="mb-1 flex items-center justify-between px-3 text-[13px] font-medium">
      <span>{label}</span>
      {count !== undefined && <span className="text-muted">{count}</span>}
    </div>
  );
}

const itemClass = (active: boolean) =>
  `flex h-8 w-full items-center justify-between gap-3 rounded-lg px-3 text-left text-[13px] transition-colors ${
    active ? "bg-tile text-ink" : "text-muted hover:bg-tile hover:text-ink"
  }`;

/** Category list for pages other than the gallery: each item links to its category page. */
export function CategoryLinks({ categories, total, active }: { categories: Category[]; total: number; active?: string }) {
  return (
    <>
      <SidebarHeading label="Categories" count={categories.length} />
      <ul className="space-y-0.5">
        <li>
          <Link href="/" className={itemClass(false)}>
            <span>All</span>
            <span className="text-xs">{total}</span>
          </Link>
        </li>
        {categories.map((c) => (
          <li key={c.slug}>
            <Link href={`/category/${c.slug}`} aria-current={active === c.slug ? "page" : undefined} className={itemClass(active === c.slug)}>
              <span className="truncate">{c.name}</span>
              <span className="text-xs">{c.count}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

/** Category list for the gallery itself: links to the category pages (for crawlers) that filter in place on a plain click. */
export function CategoryButtons({
  categories,
  total,
  active,
  onSelect,
}: {
  categories: Category[];
  total: number;
  active: string | null;
  onSelect: (slug: string | null) => void;
}) {
  return (
    <>
      <SidebarHeading label="Categories" count={categories.length} />
      <ul className="space-y-0.5">
        <li>
          <button type="button" aria-pressed={!active} onClick={() => onSelect(null)} className={itemClass(!active)}>
            <span>All</span>
            <span className="text-xs">{total}</span>
          </button>
        </li>
        {categories.map((c) => (
          <li key={c.slug}>
            <a
              href={`/category/${c.slug}`}
              aria-current={active === c.slug ? "true" : undefined}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                e.preventDefault();
                onSelect(active === c.slug ? null : c.slug);
              }}
              className={itemClass(active === c.slug)}
            >
              <span className="flex min-w-0 items-center gap-2">
                <span className="truncate">{c.name}</span>
                {active === c.slug && <span className="size-1.5 shrink-0 rounded-full bg-accent" aria-hidden />}
              </span>
              <span className="text-xs">{c.count}</span>
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}
