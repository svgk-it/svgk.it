"use client";

import { useEffect, useState } from "react";
import { isNewLogo, type Logo } from "@/lib/logo-utils";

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
  if (now === null || !isNewLogo(logo, now)) return null;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full bg-new/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-new ring-1 ring-new/30 ${className}`}
    >
      <span aria-hidden>✿</span>
      new
    </span>
  );
}
