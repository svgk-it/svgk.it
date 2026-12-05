/**
 * One-colour versions of a logo, made in the browser.
 *
 * Every painted shape is sorted into "ink" (coloured or dark) or "knockout" (white or nearly
 * white). The artwork is then redrawn inside a <mask>, ink as white and knockouts as black, in
 * the original paint order, and a single rectangle filled with currentColor shows through it.
 * A white letter on a coloured square therefore becomes a hole, not a solid block.
 *
 * Colours are read with getComputedStyle, so classes in <style> blocks, inheritance and
 * gradients are handled the same way the browser renders them.
 */

const SVG_NS = "http://www.w3.org/2000/svg";
const SHAPES = "path, rect, circle, ellipse, polygon, polyline, line, text, tspan, textPath, use";
/** Relative luminance above which a grey counts as white (a knockout). */
const KNOCKOUT_LUMINANCE = 0.55;

type Rgba = [number, number, number, number];

export interface MonoResult {
  /** SVG markup filled with currentColor. */
  svg: string;
  /** The most used saturated colour in the original, as #rrggbb, or null for black-and-white logos. */
  brand: string | null;
}

function parseRgb(value: string): Rgba | null {
  const m = /rgba?\(([^)]+)\)/.exec(value);
  if (!m) return null;
  const parts = m[1].split(/[\s,/]+/).filter(Boolean).map(Number);
  if (parts.length < 3 || parts.some(Number.isNaN)) return null;
  return [parts[0], parts[1], parts[2], parts[3] ?? 1];
}

function luminance([r, g, b]: Rgba) {
  const lin = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

function saturation([r, g, b]: Rgba) {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  return max === 0 ? 0 : (max - min) / max;
}

const hex = ([r, g, b]: Rgba) => `#${[r, g, b].map((c) => Math.round(c).toString(16).padStart(2, "0")).join("")}`;

/** White, or nearly white and nearly grey. Pale but saturated colours (yellow) stay ink. */
function isWhite(rgba: Rgba) {
  return luminance(rgba) >= KNOCKOUT_LUMINANCE && saturation(rgba) < 0.2;
}

type Paint = { kind: "none" } | { kind: "color"; rgba: Rgba };

/** Reads a computed fill or stroke. A gradient counts as its average stop colour. */
function readPaint(value: string, root: SVGSVGElement): Paint {
  if (!value || value === "none") return { kind: "none" };
  const url = /url\(["']?#([^"')]+)["']?\)/.exec(value);
  if (url) {
    const gradient = root.querySelector(`[id="${CSS.escape(url[1])}"]`);
    const stops = gradient ? [...gradient.querySelectorAll("stop")] : [];
    const colors = stops.map((s) => parseRgb(getComputedStyle(s).stopColor)).filter((c): c is Rgba => c !== null);
    if (!colors.length) return { kind: "color", rgba: [0, 0, 0, 1] };
    const avg = colors.reduce((a, c) => a.map((v, i) => v + c[i] / colors.length) as Rgba, [0, 0, 0, 0] as Rgba);
    return { kind: "color", rgba: avg };
  }
  const rgba = parseRgb(value);
  if (!rgba || rgba[3] === 0) return { kind: "none" };
  return { kind: "color", rgba };
}

function viewBoxOf(svg: SVGSVGElement): [number, number, number, number] {
  const vb = svg.getAttribute("viewBox")?.trim().split(/[\s,]+/).map(Number);
  if (vb && vb.length === 4 && vb.every((n) => !Number.isNaN(n))) return vb as [number, number, number, number];
  const w = parseFloat(svg.getAttribute("width") ?? "");
  const h = parseFloat(svg.getAttribute("height") ?? "");
  if (w > 0 && h > 0) return [0, 0, w, h];
  const box = svg.getBBox();
  return [box.x, box.y, box.width || 24, box.height || 24];
}

let counter = 0;

/**
 * `silhouette` keeps the artwork unchanged and uses its shape only (an alpha mask): no cut-outs,
 * but it works for artwork the ink/knockout pass cannot handle, such as filters inside masks.
 */
export function toMono(source: string, silhouette = false): MonoResult {
  const doc = new DOMParser().parseFromString(source, "image/svg+xml");
  const parsed = doc.documentElement;
  if (parsed.nodeName !== "svg") throw new Error("Not an SVG");
  // The files are our own, but never run anything from them.
  parsed.querySelectorAll("script, foreignObject").forEach((n) => n.remove());
  for (const el of [parsed, ...parsed.querySelectorAll("*")]) {
    for (const attr of [...el.attributes]) if (/^on/i.test(attr.name)) el.removeAttribute(attr.name);
  }

  const host = document.createElement("div");
  host.style.cssText = "position:absolute;left:-9999px;top:0;width:0;height:0;overflow:hidden;visibility:hidden";
  const svg = document.importNode(parsed, true) as unknown as SVGSVGElement;
  host.append(svg);
  document.body.append(host);

  try {
    const shapes = [...svg.querySelectorAll<SVGElement>(SHAPES)].filter((el) => !el.closest("clipPath, mask, pattern, marker"));
    const painted = shapes.map((el) => {
      const cs = getComputedStyle(el);
      return { el, fill: readPaint(cs.fill, svg), stroke: readPaint(cs.stroke, svg) };
    });

    const isInk = (p: Paint) => p.kind === "color" && !isWhite(p.rgba);
    // An all-white logo (made for dark backgrounds) has no ink: then everything painted is ink.
    const anyInk = painted.some((p) => isInk(p.fill) || isInk(p.stroke));
    const map = (p: Paint) => (p.kind === "none" ? "none" : !anyInk || isInk(p) ? "#fff" : "#000");

    const tally = new Map<string, number>();
    for (const { el, fill, stroke } of painted) {
      for (const p of [fill, stroke]) {
        if (p.kind === "color" && saturation(p.rgba) > 0.25 && !isWhite(p.rgba)) {
          const key = hex(p.rgba);
          tally.set(key, (tally.get(key) ?? 0) + 1);
        }
      }
      if (silhouette) continue;
      // Inline styles win over classes in <style> blocks.
      el.style.setProperty("fill", map(fill));
      el.style.setProperty("stroke", map(stroke));
    }
    const brand = [...tally.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;

    const [x, y, w, h] = viewBoxOf(svg);
    const id = `svgk-mono-${Date.now().toString(36)}${(counter++).toString(36)}`;
    const mask = document.createElementNS(SVG_NS, "mask");
    mask.setAttribute("id", id);
    mask.setAttribute("maskUnits", "userSpaceOnUse");
    if (silhouette) mask.setAttribute("style", "mask-type:alpha");
    for (const [k, v] of Object.entries({ x, y, width: w, height: h })) mask.setAttribute(k, String(v));
    for (const child of [...svg.childNodes]) {
      if (child.nodeName === "title" || child.nodeName === "desc") continue;
      mask.append(child);
    }
    const defs = document.createElementNS(SVG_NS, "defs");
    defs.append(mask);
    const rect = document.createElementNS(SVG_NS, "rect");
    for (const [k, v] of Object.entries({ x, y, width: w, height: h })) rect.setAttribute(k, String(v));
    rect.setAttribute("fill", "currentColor");
    rect.setAttribute("mask", `url(#${id})`);
    svg.removeAttribute("fill");
    svg.removeAttribute("style");
    if (!svg.getAttribute("viewBox")) svg.setAttribute("viewBox", `${x} ${y} ${w} ${h}`);
    svg.append(defs, rect);

    return { svg: new XMLSerializer().serializeToString(svg), brand };
  } finally {
    host.remove();
  }
}

/** True if the SVG draws at least a few pixels. */
async function drawsSomething(svg: string) {
  const img = new Image();
  img.src = `data:image/svg+xml,${encodeURIComponent(withColor(svg, "#000"))}`;
  await img.decode();
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return true;
  ctx.drawImage(img, 0, 0, 64, 64);
  const data = ctx.getImageData(0, 0, 64, 64).data;
  let painted = 0;
  for (let i = 3; i < data.length; i += 4) if (data[i] > 32) painted++;
  return painted > 8;
}

async function bestMono(source: string) {
  const result = toMono(source);
  try {
    if (await drawsSomething(result.svg)) return result;
  } catch {
    /* fall back below */
  }
  return { ...toMono(source, true), brand: result.brand };
}

const cache = new Map<string, Promise<MonoResult>>();

/** One-colour version of a file, cached per file. */
export function monoFor(file: string, load: (file: string) => Promise<string>) {
  let result = cache.get(file);
  if (!result) {
    result = load(file).then(bestMono);
    result.catch(() => cache.delete(file));
    cache.set(file, result);
  }
  return result;
}

/** Fills the currentColor rectangle with a fixed colour. */
export function withColor(monoSvg: string, color: string) {
  return monoSvg.replace(/fill="currentColor"/g, `fill="${color}"`);
}
