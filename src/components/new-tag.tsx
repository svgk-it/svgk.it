"use client";

import Link from "next/link";
import { useEffect, useState, type CSSProperties } from "react";
import { isFreshLogo, isNewLogo, isUpdatedLogo, NEW_SLUG, type Logo } from "@/lib/logo-utils";

/**
 * The current time, read after hydration. The site is a static export, so "new" is decided in the
 * browser: a tag then expires on its own, with no rebuild. Returns null during prerender.
 */
export function useNow() {
  const [now, setNow] = useState<number | null>(null);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- read the clock once on mount
  useEffect(() => setNow(Date.now()), []);
  return now;
}

export function NewTag({ logo, now, className = "" }: { logo: Logo; now: number | null; className?: string }) {
  if (now === null) return null;
  if (isUpdatedLogo(logo, now)) {
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-full bg-updated/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-updated ring-1 ring-updated/30 ${className}`}
      >
        <span aria-hidden>✦</span>
        updated
      </span>
    );
  }
  if (!isNewLogo(logo, now)) return null;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full bg-new/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-new ring-1 ring-new/30 ${className}`}
    >
      <span aria-hidden>✿</span>
      new
    </span>
  );
}

/** "new" in pastel shimmer, one bouncing span per letter (styles in globals.css). */
export function CuteWord({ word }: { word: string }) {
  return (
    <span className="cute-text" aria-label={word}>
      {word.split("").map((ch, i) => (
        <span key={i} aria-hidden style={{ "--i": i } as CSSProperties}>
          {ch}
        </span>
      ))}
    </span>
  );
}

function NewRow({ count, active }: { count: number; active: boolean }) {
  return (
    <>
      <span className="flex items-center gap-2">
        <span className="new-flower text-new" aria-hidden>
          ✿
        </span>
        <CuteWord word="new" />
        {active && <span className="size-1.5 shrink-0 rounded-full bg-new" aria-hidden />}
      </span>
      <span className="text-xs text-new">{count}</span>
    </>
  );
}

const newRowClass = (active: boolean) =>
  `new-row mb-5 flex h-8 w-full items-center justify-between gap-3 rounded-lg px-3 text-left text-[13px] transition-colors hover:bg-new/10 ${
    active ? "bg-new/10" : ""
  }`;

/** Sidebar filter in the gallery (new and updated logos). Hidden until hydration, and when the list is empty. */
export function NewFilterButton({ count, active, onSelect }: { count: number; active: boolean; onSelect: () => void }) {
  if (count === 0) return null;
  return (
    <button type="button" aria-pressed={active} onClick={onSelect} className={newRowClass(active)}>
      <NewRow count={count} active={active} />
    </button>
  );
}

/** Sidebar link on other pages, to the gallery filtered to new logos. */
export function NewFilterLink({ dates }: { dates: Pick<Logo, "added" | "updated">[] }) {
  const now = useNow();
  if (now === null) return null;
  const count = dates.filter((d) => isFreshLogo(d, now)).length;
  if (count === 0) return null;
  return (
    <Link href={`/?c=${NEW_SLUG}`} className={newRowClass(false)}>
      <NewRow count={count} active={false} />
    </Link>
  );
}
