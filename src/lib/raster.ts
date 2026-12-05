/** PNG, WebP, ICO and ZIP output, made in the browser from SVG text. */

/** Width ÷ height of an SVG, from its viewBox or size. */
export function aspectOf(svg: string) {
  const vb = /viewBox\s*=\s*["']([^"']+)["']/.exec(svg)?.[1].trim().split(/[\s,]+/).map(Number);
  if (vb && vb.length === 4 && vb[2] > 0 && vb[3] > 0) return vb[2] / vb[3];
  const w = parseFloat(/\swidth\s*=\s*["']([\d.]+)/.exec(svg)?.[1] ?? "");
  const h = parseFloat(/\sheight\s*=\s*["']([\d.]+)/.exec(svg)?.[1] ?? "");
  return w > 0 && h > 0 ? w / h : 1;
}

/** Loads SVG text as an image drawn at exactly width × height. */
async function loadImage(svg: string, width: number, height: number) {
  const doc = new DOMParser().parseFromString(svg, "image/svg+xml");
  const root = doc.documentElement;
  // Some browsers draw an SVG without a size at 150 × 150; give it the target size.
  root.setAttribute("width", String(width));
  root.setAttribute("height", String(height));
  const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(root)], { type: "image/svg+xml" }));
  try {
    const img = new Image();
    img.decoding = "async";
    img.src = url;
    await img.decode();
    return img;
  } finally {
    URL.revokeObjectURL(url);
  }
}

interface DrawOptions {
  /** Longest side of the logo, in pixels. */
  size: number;
  /** Draw on a square canvas of this size instead, with the logo centred. */
  square?: number;
  /** Space around the logo on a square canvas, as a fraction of its side. */
  padding?: number;
  background?: string;
}

export async function drawSvg(svg: string, { size, square, padding = 0, background }: DrawOptions) {
  const aspect = aspectOf(svg);
  const box = square ? square * (1 - padding * 2) : size;
  const w = Math.max(1, Math.round(aspect >= 1 ? box : box * aspect));
  const h = Math.max(1, Math.round(aspect >= 1 ? box / aspect : box));
  const canvas = document.createElement("canvas");
  canvas.width = square ?? w;
  canvas.height = square ?? h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not available");
  if (background) {
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  const img = await loadImage(svg, w, h);
  ctx.drawImage(img, Math.round((canvas.width - w) / 2), Math.round((canvas.height - h) / 2), w, h);
  return canvas;
}

export function canvasToBlob(canvas: HTMLCanvasElement, type: "image/png" | "image/webp", quality?: number) {
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((blob) => {
      if (!blob) reject(new Error("Could not make the image"));
      // Browsers that cannot encode WebP silently return a PNG.
      else if (blob.type !== type) reject(new Error(`This browser cannot make ${type.split("/")[1].toUpperCase()} files`));
      else resolve(blob);
    }, type, quality),
  );
}

/** An .ico file holding PNG images (supported by every current browser). */
export function makeIco(pngs: { size: number; data: Uint8Array }[]) {
  const header = 6 + 16 * pngs.length;
  const total = header + pngs.reduce((n, p) => n + p.data.length, 0);
  const out = new Uint8Array(total);
  const view = new DataView(out.buffer);
  view.setUint16(2, 1, true);
  view.setUint16(4, pngs.length, true);
  let offset = header;
  pngs.forEach((png, i) => {
    const e = 6 + 16 * i;
    out[e] = png.size >= 256 ? 0 : png.size;
    out[e + 1] = png.size >= 256 ? 0 : png.size;
    view.setUint16(e + 4, 1, true);
    view.setUint16(e + 6, 32, true);
    view.setUint32(e + 8, png.data.length, true);
    view.setUint32(e + 12, offset, true);
    out.set(png.data, offset);
    offset += png.data.length;
  });
  return out;
}

let crcTable: Uint32Array | null = null;
function crc32(data: Uint8Array) {
  if (!crcTable) {
    crcTable = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      crcTable[n] = c >>> 0;
    }
  }
  let crc = 0xffffffff;
  for (const b of data) crc = crcTable[(crc ^ b) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

/** A ZIP archive with no compression (the files are small, and PNGs are compressed already). */
export function makeZip(files: { name: string; data: Uint8Array | string }[]) {
  const enc = new TextEncoder();
  const now = new Date();
  const time = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1);
  const date = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
  const locals: Uint8Array[] = [];
  const centrals: Uint8Array[] = [];
  let offset = 0;

  for (const file of files) {
    const name = enc.encode(file.name);
    const data = typeof file.data === "string" ? enc.encode(file.data) : file.data;
    const crc = crc32(data);

    const local = new Uint8Array(30 + name.length);
    const lv = new DataView(local.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true); // UTF-8 names
    lv.setUint16(10, time, true);
    lv.setUint16(12, date, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, data.length, true);
    lv.setUint32(22, data.length, true);
    lv.setUint16(26, name.length, true);
    local.set(name, 30);
    locals.push(local, data);

    const central = new Uint8Array(46 + name.length);
    const cv = new DataView(central.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(12, time, true);
    cv.setUint16(14, date, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, data.length, true);
    cv.setUint32(24, data.length, true);
    cv.setUint16(28, name.length, true);
    cv.setUint32(42, offset, true);
    central.set(name, 46);
    centrals.push(central);

    offset += local.length + data.length;
  }

  const cdSize = centrals.reduce((n, c) => n + c.length, 0);
  const end = new Uint8Array(22);
  const ev = new DataView(end.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(8, files.length, true);
  ev.setUint16(10, files.length, true);
  ev.setUint32(12, cdSize, true);
  ev.setUint32(16, offset, true);
  return new Blob([...locals, ...centrals, end].map((part) => part.slice().buffer), { type: "application/zip" });
}

export function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
