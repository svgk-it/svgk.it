"use client";

import { useDeferredValue, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { LuArrowRight, LuPlus, LuSearch, LuSunMoon, LuType, LuX } from "react-icons/lu";
import { repoUrl, requestLogoUrl } from "@/lib/contribute";
import { categorySlug, isFreshLogo, isThemed, NEW_SLUG, resolveAsset, type Category, type Logo } from "@/lib/logo-utils";
import { Contribute } from "./contribute";
import { LogoSheet } from "./logo-sheet";
import { CuteWord, NewFilterButton, NewTag, useNow } from "./new-tag";
import { RepoLink } from "./repo-link";
import { CategoryButtons, Shell, SidebarNav } from "./shell";

function normalise(s: string) {
  return s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

export function Gallery({ logos, categories, footer }: { logos: Logo[]; categories: Category[]; footer: ReactNode }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const [selected, setSelected] = useState<Logo | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const deferredQuery = useDeferredValue(query);
  const now = useNow();

  // Read ?q=, ?c= and ?logo= once on load, so filtered views and logos can be linked to.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get("q");
    const c = params.get("c");
    const logo = params.get("logo");
    /* eslint-disable react-hooks/set-state-in-effect -- syncing from the URL once on mount */
    if (q) setQuery(q);
    if (c && (c === NEW_SLUG || categories.some((x) => x.slug === c))) setCategory(c);
    if (logo) {
      setSelected(
        logos.find((l) => l.id === logo || categorySlug(l.title) === logo || l.aliases?.some((a) => categorySlug(a) === logo)) ?? null,
      );
    }
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [categories, logos]);

  useEffect(() => {
    const params = new URLSearchParams();
    if (deferredQuery) params.set("q", deferredQuery);
    if (category) params.set("c", category);
    if (selected) params.set("logo", selected.id);
    const qs = params.toString();
    window.history.replaceState(null, "", qs ? `?${qs}` : window.location.pathname);
  }, [deferredQuery, category, selected]);

  // "/" focuses search.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const target = e.target as HTMLElement;
      if (e.key === "/" && !/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName) && !target.isContentEditable) {
        e.preventDefault();
        searchRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const results = useMemo(() => {
    const q = normalise(deferredQuery.trim());
    return logos.filter((logo) => {
      if (category === NEW_SLUG) {
        if (now === null || !isFreshLogo(logo, now)) return false;
      } else if (category && !logo.categories.some((c) => categorySlug(c) === category)) return false;
      if (!q) return true;
      return (
        normalise(logo.title).includes(q) ||
        Boolean(logo.aliases?.some((a) => normalise(a).includes(q))) ||
        logo.categories.some((c) => normalise(c).includes(q))
      );
    });
  }, [logos, deferredQuery, category, now]);

  const activeCategory = categories.find((c) => c.slug === category);
  const newCount = useMemo(() => (now === null ? 0 : logos.filter((l) => isFreshLogo(l, now)).length), [logos, now]);

  function selectCategory(slug: string | null) {
    setCategory(slug);
    document.getElementById("logos")?.scrollIntoView({ block: "start" });
  }

  const search = (
    <label className="flex h-9 w-full min-w-0 items-center gap-2 rounded-full bg-tile pl-3 pr-1.5 text-sm transition-shadow focus-within:shadow-[0_0_0_2px_var(--ring)] sm:w-72">
      <LuSearch className="size-4 shrink-0 text-muted" aria-hidden />
      <input
        ref={searchRef}
        type="search"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          if (window.scrollY < 200) document.getElementById("logos")?.scrollIntoView({ block: "start" });
        }}
        onKeyDown={(e) => e.key === "Escape" && setQuery("")}
        placeholder={`Search ${logos.length} logos`}
        aria-label="Search logos"
        className="h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted [&::-webkit-search-cancel-button]:hidden"
      />
      {query ? (
        <button type="button" onClick={() => setQuery("")} aria-label="Clear search" className="grid size-6 place-items-center rounded-full text-muted hover:text-ink">
          <LuX className="size-3.5" />
        </button>
      ) : (
        <kbd className="rounded-full bg-paper px-2 py-0.5 font-sans text-[11px] text-muted">/</kbd>
      )}
    </label>
  );

  return (
    <Shell
      title="Logos"
      topbar={search}
      footer={footer}
      sidebar={
        <>
          <SidebarNav current="logos" />
          <NewFilterButton
            count={newCount}
            active={category === NEW_SLUG}
            onSelect={() => selectCategory(category === NEW_SLUG ? null : NEW_SLUG)}
          />
          <CategoryButtons categories={categories} total={logos.length} active={category} onSelect={selectCategory} />
        </>
      }
    >
      {/* Hero */}
      <section className="px-4 pb-14 pt-16 text-center sm:pt-20">
        <RepoLink
          href={repoUrl()}
          className="inline-flex items-center gap-2 rounded-full p-1 pr-3 text-[13px] shadow-raised transition-colors hover:bg-tile"
        >
          <span className="rounded-full bg-ink px-2 py-0.5 text-[11px] font-medium text-paper">Open source</span>
          Contribute on GitHub
          <LuArrowRight className="size-3.5 text-muted" />
        </RepoLink>
        <h1 className="mx-auto mt-6 max-w-xl text-4xl font-semibold tracking-[-0.025em] sm:text-[46px] sm:leading-[1.1]">
          {logos.length} brand logos, ready to paste
        </h1>
        <p className="mx-auto mt-4 max-w-md text-[15px] leading-relaxed text-muted">
          Copy any logo as SVG, a React component or a data URI, in light and dark versions where the brand has them.
          Free, open source, and growing with every submission.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-2">
          <a href="#logos" className="flex h-10 items-center rounded-full bg-ink px-5 text-sm font-medium text-paper transition-opacity hover:opacity-90">
            Browse logos
          </a>
          <RepoLink
            href={requestLogoUrl()}
            className="flex h-10 items-center gap-2 rounded-full bg-tile px-5 text-sm font-medium transition-colors hover:bg-tile-hover"
          >
            <LuPlus className="size-4" /> Submit a logo
          </RepoLink>
        </div>
      </section>

      <section aria-label="Logos" className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        {/* Category chips on small screens, where the sidebar is hidden. */}
        <ul className="-mx-4 mb-6 flex gap-1.5 overflow-x-auto px-4 pb-1 lg:hidden">
          {newCount > 0 && (
            <li>
              <button
                type="button"
                aria-pressed={category === NEW_SLUG}
                onClick={() => selectCategory(category === NEW_SLUG ? null : NEW_SLUG)}
                className={`new-row flex h-8 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-[13px] transition-colors ${
                  category === NEW_SLUG ? "bg-new/15" : "bg-tile"
                }`}
              >
                <span className="new-flower text-new" aria-hidden>
                  ✿
                </span>
                <CuteWord word="new" />
                <span className="text-[11px] text-new">{newCount}</span>
              </button>
            </li>
          )}
          {[{ name: "All", slug: null as string | null, count: logos.length }, ...categories].map((c) => (
            <li key={c.slug ?? "all"}>
              <button
                type="button"
                aria-pressed={category === c.slug}
                onClick={() => selectCategory(c.slug === category ? null : c.slug)}
                className={`flex h-8 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-[13px] transition-colors ${
                  category === c.slug ? "bg-ink text-paper" : "bg-tile text-muted hover:text-ink"
                }`}
              >
                {c.name}
                <span className="text-[11px] opacity-60">{c.count}</span>
              </button>
            </li>
          ))}
        </ul>

        <div id="logos" className="mb-4 flex scroll-mt-20 items-center justify-between gap-4">
          <h2 className="flex items-center gap-2 text-[15px] font-medium">
            <span className="size-1.5 rounded-full bg-accent" aria-hidden />
            {category === NEW_SLUG ? "New and updated" : (activeCategory?.name ?? "All logos")}
          </h2>
          <p className="truncate text-[13px] text-muted" aria-live="polite">
            {results.length} {results.length === 1 ? "logo" : "logos"}
            {deferredQuery ? ` matching "${deferredQuery}"` : ""}
          </p>
        </div>

        {results.length > 0 ? (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
            {results.map((logo) => (
              <li key={logo.id} className="tile">
                <a
                  href={`/logo/${logo.id}`}
                  onClick={(e) => {
                    // A plain click opens the sheet in place; new-tab clicks and crawlers get the logo's page.
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                    e.preventDefault();
                    setSelected(logo);
                  }}
                  className="group block w-full rounded-[20px] bg-paper p-2 text-left shadow-raised transition-colors duration-150 hover:bg-tile"
                >
                  <span className="dots relative grid aspect-[4/3] place-items-center rounded-xl bg-tile transition-colors duration-150 group-hover:bg-tile-hover">
                    {/* Plain <img> on purpose: third-party SVGs stay sandboxed and are lazy-loaded. */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={resolveAsset(logo.route, "dark")}
                      alt={`${logo.title} logo`}
                      loading="lazy"
                      decoding="async"
                      className="size-11 object-contain transition-transform duration-200 ease-out group-hover:scale-110 motion-reduce:transition-none"
                    />
                    <NewTag logo={logo} now={now} className="absolute left-2 top-2" />
                    <span className="absolute right-2.5 top-2.5 flex gap-1.5 text-muted">
                      {isThemed(logo.route) && <LuSunMoon className="size-3" aria-label="Light and dark versions" />}
                      {logo.wordmark && <LuType className="size-3" aria-label="Has wordmark" />}
                    </span>
                  </span>
                  <span className="flex items-baseline justify-between gap-2 px-1.5 pb-1 pt-2.5">
                    <span className="truncate text-sm font-medium">
                      {logo.title}
                      {logo.aliases?.length ? <span className="font-normal text-muted"> ({logo.aliases[0]})</span> : null}
                    </span>
                    <span className="shrink-0 text-xs text-muted">{logo.categories[0]}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <div className="dots rounded-[20px] bg-tile px-6 py-16 text-center">
            <p className="font-medium">No logos match &ldquo;{deferredQuery}&rdquo;</p>
            <p className="mt-1 text-sm text-muted">
              Try a shorter name, or{" "}
              <button
                type="button"
                className="text-ink underline underline-offset-4"
                onClick={() => {
                  setQuery("");
                  setCategory(null);
                }}
              >
                clear the filters
              </button>
              .
            </p>
            <RepoLink
              href={requestLogoUrl(deferredQuery.trim())}
              className="mt-6 inline-flex h-9 items-center gap-2 rounded-full bg-ink px-4 text-[13px] font-medium text-paper transition-opacity hover:opacity-90"
            >
              <LuPlus className="size-4" /> Request {deferredQuery.trim() ? `"${deferredQuery.trim()}"` : "a logo"}
            </RepoLink>
          </div>
        )}

        <Contribute />
      </section>

      <LogoSheet logo={selected} onClose={() => setSelected(null)} />
    </Shell>
  );
}
