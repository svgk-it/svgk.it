"use client";

import { useState } from "react";
import { LuCode } from "react-icons/lu";
import { LogoSheet } from "@/components/logo-sheet";
import type { Logo } from "@/lib/logo-utils";

/** Opens the full copy and export sheet (the same one the gallery uses) for one logo. */
export function OpenKit({ logo }: { logo: Logo }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex h-10 items-center gap-2 rounded-full bg-ink px-5 text-sm font-medium text-paper transition-opacity hover:opacity-90"
      >
        <LuCode className="size-4" /> Copy and export
      </button>
      <LogoSheet logo={open ? logo : null} onClose={() => setOpen(false)} />
    </>
  );
}
