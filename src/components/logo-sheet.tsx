"use client";

import { useEffect, useRef, useState } from "react";
import {
  LuArrowUpRight,
  LuBadge,
  LuBookOpen,
  LuCheck,
  LuCode,
  LuCopy,
  LuDownload,
  LuFlag,
  LuHistory,
  LuImage,
  LuLink,
  LuPackage,
  LuPalette,
  LuWind,
  LuX,
} from "react-icons/lu";
import { reportLogoUrl } from "@/lib/contribute";
import { fetchSvg, toBadge, toCssMask, toDataUri, toJsx, toTailwindUtility } from "@/lib/formats";
import { monoFor, withColor } from "@/lib/mono";
import { aspectOf, canvasToBlob, downloadBlob, drawSvg, makeIco, makeZip } from "@/lib/raster";
import { NewTag, useNow } from "./new-tag";
import { RepoLink } from "./repo-link";
import { formatDate, isThemed, resolveAsset, type Asset, type Logo } from "@/lib/logo-utils";
import { site } from "@/lib/site";

type Variant = "icon" | "wordmark";
type Background = "light" | "dark";
type ColorMode = "original" | "mono";
type Tab = "code" | "image";

/** "current" means currentColor: the logo takes the colour of the text around it. */
const TEXT_COLOR = "current";
const SWATCHES = ["#0a0a0a", "#ffffff", "#ff8fcf", "#c4a7ff", "#7fe0c8", "#ff6b5f"];
const SIZES = [64, 128, 256, 512, 1024];
/** Text colour used to preview currentColor on each background. */
const PREVIEW_INK: Record<Background, string> = { light: "#0a0a0a", dark: "#ededed" };

export function LogoSheet({ logo, onClose }: { logo: Logo | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const now = useNow();
  const [variant, setVariant] = useState<Variant>("icon");
  const [background, setBackground] = useState<Background>("dark");
  /** -1 is the current artwork; 0… index logo.history. */
  const [version, setVersion] = useState(-1);
  const [mode, setMode] = useState<ColorMode>("original");
  const [color, setColor] = useState(TEXT_COLOR);
  const [tab, setTab] = useState<Tab>("code");
  const [size, setSize] = useState(512);
  /** What is typed in the size field; `size` only takes values in range, so typing "300" passes through "3" and "30". */
  const [sizeText, setSizeText] = useState("512");
  const [mono, setMono] = useState<{ file: string; svg: string; brand: string | null } | null>(null);
  const [monoError, setMonoError] = useState(false);

  // Reset choices whenever a different logo opens.
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- reset per opened logo */
    setVariant("icon");
    setBackground("dark");
    setVersion(-1);
    setMode("original");
    setColor(TEXT_COLOR);
    setTab("code");
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [logo]);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (logo && !dialog.open) dialog.showModal();
    if (!logo && dialog.open) dialog.close();
  }, [logo]);

  const base = logo ? (version >= 0 && logo.history?.[version] ? logo.history[version] : logo) : undefined;
  const hasWordmark = Boolean(base?.wordmark);
  const shownVariant: Variant = variant === "wordmark" && hasWordmark ? "wordmark" : "icon";
  const asset: Asset | undefined = base ? (shownVariant === "wordmark" ? base.wordmark : base.route) : undefined;
  const file = asset ? resolveAsset(asset, background) : "";
  // One-colour versions start from the light-background file: it has dark ink on a light ground.
  const monoSource = asset ? resolveAsset(asset, "light") : "";
  const name = logo ? logo.title + (shownVariant === "wordmark" ? " Wordmark" : "") : "";
  const slug = logo ? `logo-${logo.id}${shownVariant === "wordmark" ? "-wordmark" : ""}` : "logo";
  const stem = (file.split("/").pop() ?? "logo.svg").replace(/\.svg$/i, "");
  const fileName = mode === "mono" ? `${stem}-mono.svg` : `${stem}.svg`;

  // Make the one-colour version when it is first needed (to preview it, or for the badge and mask exports).
  useEffect(() => {
    if (!monoSource || mode !== "mono") return;
    let live = true;
    monoFor(monoSource, fetchSvg)
      .then((r) => live && (setMono({ file: monoSource, ...r }), setMonoError(false)))
      .catch(() => live && setMonoError(true));
    return () => {
      live = false;
    };
  }, [monoSource, mode]);

  const loadMono = () => monoFor(monoSource, fetchSvg);

  /** The SVG every copy and export uses: the chosen file, or the one-colour version in the chosen colour. */
  async function currentSvg() {
    if (mode === "original") return fetchSvg(file);
    const { svg } = await loadMono();
    return color === TEXT_COLOR ? svg : withColor(svg, color);
  }

  /** Raster exports need a real colour in place of currentColor. */
  async function rasterSvg() {
    if (mode === "original") return fetchSvg(file);
    const { svg } = await loadMono();
    return withColor(svg, color === TEXT_COLOR ? PREVIEW_INK[background] : color);
  }

  async function exportImage(type: "image/png" | "image/webp") {
    const canvas = await drawSvg(await rasterSvg(), { size });
    downloadBlob(await canvasToBlob(canvas, type, 0.92), `${stem}${mode === "mono" ? "-mono" : ""}-${size}.${type === "image/png" ? "png" : "webp"}`);
  }

  async function copyPng() {
    const blob = rasterSvg()
      .then((svg) => drawSvg(svg, { size }))
      .then((canvas) => canvasToBlob(canvas, "image/png"));
    try {
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
    } catch (e) {
      throw new Error(e instanceof DOMException && e.name === "NotAllowedError" ? "Browser blocked image copy" : "Copy failed");
    }
  }

  async function exportFavicons() {
    if (!logo || !base) return;
    // Favicons always use the icon, in the chosen version, background and colour.
    const iconAsset = base.route;
    const iconFile = resolveAsset(iconAsset, background);
    let svg = await fetchSvg(iconFile);
    if (mode === "mono") {
      const { svg: m } = await monoFor(resolveAsset(iconAsset, "light"), fetchSvg);
      svg = withColor(m, color === TEXT_COLOR ? PREVIEW_INK[background] : color);
    }
    const png = async (square: number, opts: { padding?: number; background?: string } = {}) =>
      new Uint8Array(await (await canvasToBlob(await drawSvg(svg, { size: square, square, ...opts }), "image/png")).arrayBuffer());
    const ground = background === "light" ? "#ffffff" : "#0a0a0a";
    const [p16, p32, p48, p180, p192, p512] = await Promise.all([
      png(16),
      png(32),
      png(48),
      png(180, { padding: 0.12, background: ground }),
      png(192, { padding: 0.08 }),
      png(512, { padding: 0.08 }),
    ]);
    const manifest = JSON.stringify(
      {
        icons: [
          { src: "/icon-192.png", type: "image/png", sizes: "192x192" },
          { src: "/icon-512.png", type: "image/png", sizes: "512x512" },
        ],
      },
      null,
      2,
    );
    const html = `<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/manifest.webmanifest">
`;
    const zip = makeZip([
      { name: "favicon.ico", data: makeIco([{ size: 16, data: p16 }, { size: 32, data: p32 }, { size: 48, data: p48 }]) },
      { name: "icon.svg", data: svg },
      { name: "apple-touch-icon.png", data: p180 },
      { name: "icon-192.png", data: p192 },
      { name: "icon-512.png", data: p512 },
      { name: "manifest.webmanifest", data: manifest + "\n" },
      { name: "head.html", data: html },
    ]);
    downloadBlob(zip, `${logo.id}-favicons.zip`);
  }

  async function maskSvg() {
    return withColor((await loadMono()).svg, "#000");
  }

  async function badge() {
    if (!logo) return "";
    const { svg, brand } = await loadMono();
    // White logo on the brand colour; light or missing brand colours fall back to near-black.
    const dark = brand && luminanceOf(brand) < 0.5 ? brand : "#0a0a0a";
    return toBadge(withColor(svg, "#ffffff"), logo.title, dark, logo.url || site.url);
  }

  async function downloadSvg() {
    downloadBlob(new Blob([await currentSvg()], { type: "image/svg+xml" }), fileName);
  }

  const monoReady = mono && mono.file === monoSource ? mono.svg : null;
  const previewSrc = (bg: Background) => {
    if (!asset) return "";
    if (mode === "original") return resolveAsset(asset, bg);
    if (!monoReady) return "";
    return toDataUri(withColor(monoReady, color === TEXT_COLOR ? PREVIEW_INK[bg] : color));
  };
  const canPickBackground = mode === "original" && isThemed(asset);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && ref.current?.close()}
      aria-labelledby="sheet-title"
      className="sheet m-auto max-h-[calc(100dvh-2rem)] w-[min(620px,calc(100vw-2rem))] overflow-y-auto rounded-[22px] bg-paper p-2 text-ink shadow-raised"
    >
      {logo && base && asset && (
        <div className="flex flex-col">
          <div className="flex items-center justify-between gap-4 px-3 pb-3 pt-2">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 id="sheet-title" className="truncate text-[15px] font-medium">
                  {logo.title}
                </h2>
                <NewTag logo={logo} now={now} className="shrink-0" />
              </div>
              <p className="truncate text-xs text-muted">
                {logo.categories.join(", ")}
                {logo.aliases?.length ? ` · Also ${logo.aliases.join(", ")}` : ""}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              {hasWordmark && (
                <Segmented
                  label="Variant"
                  value={shownVariant}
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

          {logo.history && logo.history.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 px-3 pb-3">
              <span className="inline-flex items-center gap-1.5 text-xs text-muted">
                <LuHistory className="size-3.5" /> Version
              </span>
              <Segmented
                label="Version"
                value={String(version)}
                onChange={(v) => setVersion(Number(v))}
                options={[
                  { value: "-1", label: logo.updated ? `Current · ${formatDate(logo.updated)}` : "Current" },
                  ...logo.history.map((v, i) => ({ value: String(i), label: `Until ${formatDate(v.until)}` })),
                ]}
              />
            </div>
          )}

          {/* Preview on both backgrounds, so contrast problems are visible before copying. */}
          <div className="grid grid-cols-2 gap-2">
            {(["light", "dark"] as const).map((bg) => {
              const chosen = canPickBackground && background === bg;
              const src = previewSrc(bg);
              return (
                <button
                  key={bg}
                  type="button"
                  onClick={() => canPickBackground && setBackground(bg)}
                  aria-label={`${bg} background version`}
                  aria-pressed={canPickBackground ? chosen : undefined}
                  className={`relative grid h-44 place-items-center rounded-xl p-6 transition-shadow ${
                    bg === "light" ? "bg-swatch-light" : "dots bg-tile"
                  } ${canPickBackground ? "cursor-pointer" : "cursor-default"} ${chosen ? "shadow-[0_0_0_2px_var(--accent)]" : ""}`}
                >
                  {src ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={src}
                      alt={`${logo.title} on a ${bg} background`}
                      className="max-h-full max-w-full object-contain"
                      style={{ height: shownVariant === "wordmark" ? 40 : 64 }}
                    />
                  ) : (
                    <span className={`text-xs ${bg === "light" ? "text-neutral-500" : "text-muted"}`}>
                      {monoError ? "Could not make a one-colour version" : "…"}
                    </span>
                  )}
                  <span className={`absolute left-3 top-2.5 text-[11px] ${bg === "light" ? "text-neutral-500" : "text-muted"}`}>
                    {bg === "light" ? "Light" : "Dark"}
                    {chosen ? " · selected" : ""}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2 px-3 pt-3">
            <span className="inline-flex items-center gap-1.5 text-xs text-muted">
              <LuPalette className="size-3.5" /> Colour
            </span>
            <Segmented
              label="Colour"
              value={mode}
              onChange={(v) => setMode(v as ColorMode)}
              options={[
                { value: "original", label: "Original" },
                { value: "mono", label: "One colour" },
              ]}
            />
            {mode === "mono" && (
              <div role="radiogroup" aria-label="Logo colour" className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  role="radio"
                  aria-checked={color === TEXT_COLOR}
                  onClick={() => setColor(TEXT_COLOR)}
                  title="currentColor: takes the colour of the surrounding text"
                  className={`h-6 rounded-full px-2.5 text-[11px] transition-colors ${
                    color === TEXT_COLOR ? "bg-ink text-paper" : "bg-tile text-muted hover:text-ink"
                  }`}
                >
                  Text colour
                </button>
                {SWATCHES.map((c) => (
                  <button
                    key={c}
                    type="button"
                    role="radio"
                    aria-checked={color === c}
                    aria-label={c}
                    onClick={() => setColor(c)}
                    className={`size-6 rounded-full ring-1 ring-white/15 transition-shadow ${color === c ? "shadow-[0_0_0_2px_var(--paper),0_0_0_4px_var(--ink)]" : ""}`}
                    style={{ background: c }}
                  />
                ))}
                <label
                  className={`relative grid size-6 cursor-pointer place-items-center overflow-hidden rounded-full ring-1 ring-white/15 ${
                    color !== TEXT_COLOR && !SWATCHES.includes(color) ? "shadow-[0_0_0_2px_var(--paper),0_0_0_4px_var(--ink)]" : ""
                  }`}
                  style={{ background: "conic-gradient(#ff8fcf, #ffd38a, #7fe0c8, #8fb8ff, #c4a7ff, #ff8fcf)" }}
                  title="Pick any colour"
                >
                  <input
                    type="color"
                    aria-label="Pick any colour"
                    value={color.startsWith("#") && color.length === 7 ? color : "#ff8fcf"}
                    onChange={(e) => setColor(e.target.value)}
                    className="absolute inset-0 cursor-pointer opacity-0"
                  />
                </label>
              </div>
            )}
          </div>
          <p className="px-3 pt-2 text-xs text-muted">
            {mode === "mono"
              ? color === TEXT_COLOR
                ? "Uses currentColor, so the logo takes the colour of the text around it. White parts are cut out."
                : "One colour, with the white parts cut out."
              : isThemed(asset)
                ? "Separate files for light and dark backgrounds. Click a preview to choose which one to copy."
                : " "}
          </p>

          <div className="px-1 pt-3">
            <Segmented
              label="Export"
              value={tab}
              onChange={(v) => setTab(v as Tab)}
              options={[
                { value: "code", label: "Code" },
                { value: "image", label: "Image" },
              ]}
            />
          </div>

          {tab === "code" ? (
            <div className="grid grid-cols-2 gap-2 px-1 pt-3 sm:grid-cols-3">
              <ActionButton icon={<LuCopy />} label="Copy SVG" run={(c) => c(currentSvg)} />
              <ActionButton icon={<LuCode />} label="Copy TSX" run={(c) => c(async () => toJsx(await currentSvg(), name))} />
              <ActionButton icon={<LuCode />} label="Copy JSX" run={(c) => c(async () => toJsx(await currentSvg(), name, false))} />
              <ActionButton icon={<LuCopy />} label="Copy data URI" run={(c) => c(async () => toDataUri(await currentSvg()))} />
              <ActionButton icon={<LuCode />} label="Copy CSS mask" run={(c) => c(async () => toCssMask(await maskSvg(), slug, aspectOf(await maskSvg())))} />
              <ActionButton icon={<LuWind />} label="Copy Tailwind" run={(c) => c(async () => toTailwindUtility(await maskSvg(), slug, aspectOf(await maskSvg())))} />
              <ActionButton icon={<LuBadge />} label="Copy README badge" run={(c) => c(badge)} />
              {mode === "original" ? (
                <ActionButton icon={<LuLink />} label="Copy URL" run={(c) => c(async () => `${site.url}${file}`)} />
              ) : (
                <span className="hidden sm:block" />
              )}
              <ActionButton icon={<LuDownload />} label="Download SVG" primary run={() => downloadSvg()} />
            </div>
          ) : (
            <div className="px-1 pt-3">
              <div className="flex flex-wrap items-center gap-1.5 px-2">
                <span className="mr-1 text-xs text-muted">Size</span>
                {SIZES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={size === s}
                    onClick={() => {
                      setSize(s);
                      setSizeText(String(s));
                    }}
                    className={`h-7 rounded-full px-2.5 text-xs tabular-nums transition-colors ${size === s ? "bg-ink text-paper" : "bg-tile text-muted hover:text-ink"}`}
                  >
                    {s}
                  </button>
                ))}
                <label className="ml-1 inline-flex h-7 items-center gap-1 rounded-full bg-tile pl-2.5 pr-2 text-xs text-muted">
                  <input
                    type="number"
                    min={16}
                    max={4096}
                    value={sizeText}
                    onChange={(e) => {
                      setSizeText(e.target.value);
                      const n = Number(e.target.value);
                      if (n >= 16 && n <= 4096) setSize(Math.round(n));
                    }}
                    onBlur={() => setSizeText(String(size))}
                    aria-label="Size in pixels (longest side)"
                    className="w-14 bg-transparent text-ink tabular-nums outline-none"
                  />
                  px
                </label>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-3 sm:grid-cols-4">
                <ActionButton icon={<LuImage />} label="PNG" primary run={() => exportImage("image/png")} />
                <ActionButton icon={<LuImage />} label="WebP" run={() => exportImage("image/webp")} />
                <ActionButton icon={<LuCopy />} label="Copy PNG" run={() => copyPng()} />
                <ActionButton icon={<LuPackage />} label="Favicons" run={() => exportFavicons()} />
              </div>
              <p className="px-2 pt-2.5 text-xs text-muted">
                Size is the longest side. Favicons are a .zip with favicon.ico, icon.svg, Apple and Android icons, and the HTML to paste.
              </p>
            </div>
          )}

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

function luminanceOf(color: string) {
  const n = parseInt(color.replace("#", ""), 16);
  const lin = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
}

function Segmented({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: { value: string; label: string }[] }) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex flex-wrap rounded-full bg-tile p-0.5">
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

/**
 * A button that runs a copy or an export and shows the result. `run` gets a `copy` helper for
 * text; exports that download a file just do their work.
 */
function ActionButton({
  icon,
  label,
  run,
  primary = false,
}: {
  icon: React.ReactNode;
  label: string;
  run: (copy: (getText: () => Promise<string>) => Promise<void>) => Promise<void>;
  primary?: boolean;
}) {
  const [state, setState] = useState<{ kind: "idle" | "busy" | "done" | "error"; message?: string }>({ kind: "idle" });

  useEffect(() => {
    if (state.kind === "idle" || state.kind === "busy") return;
    const t = setTimeout(() => setState({ kind: "idle" }), state.kind === "error" ? 2600 : 1600);
    return () => clearTimeout(t);
  }, [state]);

  async function go() {
    let copied = false;
    setState({ kind: "busy" });
    try {
      await run(async (getText) => {
        copied = true;
        await copyText(getText);
      });
      setState({ kind: "done", message: copied || label.startsWith("Copy") ? "Copied" : "Done" });
    } catch (e) {
      setState({ kind: "error", message: e instanceof Error && e.message.length < 48 ? e.message : "Failed" });
    }
  }

  const text = state.kind === "done" || state.kind === "error" ? state.message : label;
  return (
    <button
      type="button"
      onClick={go}
      disabled={state.kind === "busy"}
      className={`flex h-9 items-center justify-center gap-2 rounded-full px-3 text-[13px] font-medium transition-colors disabled:opacity-60 [&_svg]:size-4 ${
        primary ? "bg-ink text-paper hover:opacity-90" : "bg-tile hover:bg-tile-hover"
      }`}
    >
      {state.kind === "done" ? <LuCheck className="text-accent" /> : <span className={primary ? "" : "text-muted"}>{icon}</span>}
      <span aria-live="polite" className="truncate">
        {text}
      </span>
    </button>
  );
}
