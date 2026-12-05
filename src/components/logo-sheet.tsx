"use client";

import { useEffect, useRef, useState } from "react";
import { LuArrowUpRight, LuBookOpen, LuCheck, LuCode, LuCopy, LuDownload, LuFlag, LuLink, LuX } from "react-icons/lu";
import { reportLogoUrl } from "@/lib/contribute";
import { fetchSvg, toDataUri, toJsx } from "@/lib/formats";
import { NewTag, useNow } from "./new-tag";
import { RepoLink } from "./repo-link";
import { isThemed, resolveAsset, type Asset, type Logo } from "@/lib/logo-utils";
import { site } from "@/lib/site";

type Variant = "icon" | "wordmark";
type Background = "light" | "dark";

export function LogoSheet({ logo, onClose }: { logo: Logo | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const now = useNow();
  const [variant, setVariant] = useState<Variant>("icon");
  const [background, setBackground] = useState<Background>("dark");

  // Reset choices whenever a different logo opens.
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- reset per opened logo */
    setVariant("icon");
    setBackground("dark");
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [logo]);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (logo && !dialog.open) dialog.showModal();
    if (!logo && dialog.open) dialog.close();
  }, [logo]);

  const asset: Asset | undefined = logo ? (variant === "wordmark" && logo.wordmark ? logo.wordmark : logo.route) : undefined;
  const file = asset ? resolveAsset(asset, background) : "";
  const fileName = file.split("/").pop() ?? "";
  const name = logo ? logo.title + (variant === "wordmark" ? " Wordmark" : "") : "";

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && ref.current?.close()}
      aria-labelledby="sheet-title"
      className="sheet m-auto w-[min(600px,calc(100vw-2rem))] rounded-[22px] bg-paper p-2 text-ink shadow-raised"
    >
      {logo && asset && (
        <div className="flex flex-col">
          <div className="flex items-center justify-between gap-4 px-3 pb-3 pt-2">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 id="sheet-title" className="truncate text-[15px] font-medium">
                  {logo.title}
                </h2>
                <NewTag logo={logo} now={now} className="shrink-0" />
              </div>
              <p className="truncate text-xs text-muted">{logo.categories.join(", ")}</p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              {logo.wordmark && (
                <Segmented
                  label="Variant"
                  value={variant}
                  onChange={(v) => setVariant(v as Variant)}
                  options={[
                    { value: "icon", label: "Icon" },
                    { value: "wordmark", label: "Wordmark" },
                  ]}
                />
              )}
              <button
                type="button"
                onClick={() => ref.current?.close()}
                aria-label="Close"
                className="grid size-8 place-items-center rounded-full text-muted transition-colors hover:bg-tile hover:text-ink"
              >
                <LuX className="size-4" />
              </button>
            </div>
          </div>

          {/* Preview on both backgrounds, so contrast problems are visible before copying. */}
          <div className="grid grid-cols-2 gap-2">
            {(["light", "dark"] as const).map((bg) => {
              const themed = isThemed(asset);
              const chosen = themed && background === bg;
              return (
                <button
                  key={bg}
                  type="button"
                  onClick={() => themed && setBackground(bg)}
                  aria-label={`${bg} background version`}
                  aria-pressed={themed ? chosen : undefined}
                  className={`relative grid h-44 place-items-center rounded-xl p-6 transition-shadow ${
                    bg === "light" ? "bg-swatch-light" : "dots bg-tile"
                  } ${themed ? "cursor-pointer" : "cursor-default"} ${chosen ? "shadow-[0_0_0_2px_var(--accent)]" : ""}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={resolveAsset(asset, bg)}
                    alt={`${logo.title} on a ${bg} background`}
                    className="max-h-full max-w-full object-contain"
                    style={{ height: variant === "wordmark" ? 40 : 64 }}
                  />
                  <span className={`absolute left-3 top-2.5 text-[11px] ${bg === "light" ? "text-neutral-500" : "text-muted"}`}>
                    {bg === "light" ? "Light" : "Dark"}
                    {chosen ? " · selected" : ""}
                  </span>
                </button>
              );
            })}
          </div>
          {isThemed(asset) && (
            <p className="px-3 pt-2.5 text-xs text-muted">Separate files for light and dark backgrounds. Click a preview to choose which one to copy.</p>
          )}

          <div className="grid grid-cols-2 gap-2 px-1 pt-4 sm:grid-cols-3">
            <CopyButton icon={<LuCopy />} label="Copy SVG" getText={() => fetchSvg(file)} />
            <CopyButton icon={<LuCode />} label="Copy TSX" getText={async () => toJsx(await fetchSvg(file), name)} />
            <CopyButton icon={<LuCode />} label="Copy JSX" getText={async () => toJsx(await fetchSvg(file), name, false)} />
            <CopyButton icon={<LuCopy />} label="Copy data URI" getText={async () => toDataUri(await fetchSvg(file))} />
            <CopyButton icon={<LuLink />} label="Copy URL" getText={async () => `${site.url}${file}`} />
            <a
              href={file}
              download={fileName}
              className="flex h-9 items-center justify-center gap-2 rounded-full bg-ink px-3 text-[13px] font-medium text-paper transition-opacity hover:opacity-90"
            >
              <LuDownload className="size-4" /> Download
            </a>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line px-3 pb-1 pt-3 text-[13px]">
            {logo.url && (
              <a href={logo.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-muted transition-colors hover:text-ink">
                Website <LuArrowUpRight className="size-3.5" />
              </a>
            )}
            {logo.brandUrl && (
              <a href={logo.brandUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-muted transition-colors hover:text-ink">
                <LuBookOpen className="size-3.5" /> Brand guidelines
              </a>
            )}
            <RepoLink
              href={reportLogoUrl(logo.title)}
              className="inline-flex items-center gap-1 text-muted transition-colors hover:text-ink"
            >
              <LuFlag className="size-3.5" /> Report a problem
            </RepoLink>
            <span className="ml-auto font-mono text-xs text-muted">{fileName}</span>
          </div>
        </div>
      )}
    </dialog>
  );
}

function Segmented({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: { value: string; label: string }[] }) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-full bg-tile p-0.5">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={`rounded-full px-3 py-1 text-xs transition-colors ${value === o.value ? "bg-paper text-ink shadow-raised" : "text-muted hover:text-ink"}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/**
 * Copies text produced asynchronously. ClipboardItem with a promise keeps the click's user
 * activation while the SVG is fetched (needed in Safari); older browsers fall back.
 */
async function copyText(getText: () => Promise<string>) {
  if (typeof ClipboardItem !== "undefined" && navigator.clipboard?.write) {
    try {
      const blob = getText().then((t) => new Blob([t], { type: "text/plain" }));
      await navigator.clipboard.write([new ClipboardItem({ "text/plain": blob })]);
      return;
    } catch {
      /* fall through */
    }
  }
  const text = await getText();
  try {
    await navigator.clipboard.writeText(text);
    return;
  } catch {
    /* fall through */
  }
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.cssText = "position:fixed;opacity:0;pointer-events:none";
  document.body.append(area);
  area.select();
  const ok = document.execCommand("copy");
  area.remove();
  if (!ok) throw new Error("Copy failed");
}

function CopyButton({ icon, label, getText }: { icon: React.ReactNode; label: string; getText: () => Promise<string> }) {
  const [state, setState] = useState<"idle" | "done" | "error">("idle");

  useEffect(() => {
    if (state === "idle") return;
    const t = setTimeout(() => setState("idle"), 1600);
    return () => clearTimeout(t);
  }, [state]);

  async function copy() {
    try {
      await copyText(getText);
      setState("done");
    } catch {
      setState("error");
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="flex h-9 items-center justify-center gap-2 rounded-full bg-tile px-3 text-[13px] font-medium transition-colors hover:bg-tile-hover [&_svg]:size-4"
    >
      {state === "done" ? <LuCheck className="text-accent" /> : <span className="text-muted">{icon}</span>}
      <span aria-live="polite">{state === "done" ? "Copied" : state === "error" ? "Copy failed" : label}</span>
    </button>
  );
}
