/** Conversions used by the copy buttons. All run in the browser on SVG text fetched on demand. */

export async function fetchSvg(route: string) {
  const res = await fetch(route);
  if (!res.ok) throw new Error(`Failed to load ${route}`);
  return cleanSvg(await res.text());
}

export function cleanSvg(svg: string) {
  return svg
    .replace(/\r\n?/g, "\n")
    .replace(/<\?xml[\s\S]*?\?>/g, "")
    .replace(/<!DOCTYPE[\s\S]*?>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .trim();
}

export function toDataUri(svg: string) {
  return `data:image/svg+xml,${encodeURIComponent(svg.replace(/\s+/g, " "))}`;
}

export function toBase64(svg: string) {
  const bytes = new TextEncoder().encode(svg);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return `data:image/svg+xml;base64,${btoa(bin)}`;
}

export function componentName(title: string) {
  const words = title
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\+/g, " Plus ")
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean);
  let name = words.map((w) => w[0].toUpperCase() + w.slice(1)).join("") || "Logo";
  if (/^[0-9]/.test(name)) name = `Logo${name}`;
  return `${name}Logo`;
}

const keepAsIs = /^(data-|aria-)/;
const special: Record<string, string> = {
  class: "className",
  for: "htmlFor",
  "xlink:href": "xlinkHref",
  "xml:space": "xmlSpace",
  "xml:lang": "xmlLang",
  "xmlns:xlink": "xmlnsXlink",
};

function camel(attr: string) {
  if (special[attr]) return special[attr];
  if (keepAsIs.test(attr)) return attr;
  return attr.replace(/[-:]([a-z])/g, (_, c: string) => c.toUpperCase());
}

function styleToObject(style: string) {
  const parts = style
    .split(";")
    .map((d) => d.trim())
    .filter(Boolean)
    .map((d) => {
      const i = d.indexOf(":");
      if (i === -1) return null;
      const key = d.slice(0, i).trim();
      const value = d.slice(i + 1).trim().replace(/"/g, "'");
      const prop = key.startsWith("--") ? `"${key}"` : key.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());
      return `${prop}: "${value}"`;
    })
    .filter(Boolean);
  return `{{ ${parts.join(", ")} }}`;
}

/** Converts SVG markup to a typed React component. */
export function toJsx(svg: string, title: string, typescript = true) {
  const name = componentName(title);
  let body = svg.replace(/<([a-zA-Z][\w:-]*)((?:\s+[^\s=>/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'))?)*)\s*(\/?)>/g, (_m, tag: string, attrs: string, selfClose: string) => {
    const converted = attrs.replace(/\s+([^\s=>/]+)(?:\s*=\s*("[^"]*"|'[^']*'))?/g, (_a, attr: string, value?: string) => {
      const key = camel(attr);
      if (value === undefined) return ` ${key}`;
      const inner = value.slice(1, -1);
      if (attr === "style") return ` style=${styleToObject(inner)}`;
      return ` ${key}="${inner.replace(/"/g, "&quot;")}"`;
    });
    return `<${tag}${converted}${selfClose ? " /" : ""}>`;
  });
  // Spread props last on the root element so the caller's width, height and className win.
  body = body.replace(/<svg\b([^>]*?)(\s*\/?)>/, "<svg$1 {...props}$2>");
  // Inline <style> blocks need to be template literals in JSX.
  body = body.replace(/<style([^>]*)>([\s\S]*?)<\/style>/g, (_m, a: string, css: string) => `<style${a}>{\`${css.replace(/`/g, "\\`")}\`}</style>`);

  const indented = body
    .split("\n")
    .map((l) => `    ${l}`)
    .join("\n");

  return typescript
    ? `import type { SVGProps } from "react";\n\nexport function ${name}(props: SVGProps<SVGSVGElement>) {\n  return (\n${indented}\n  );\n}\n`
    : `export function ${name}(props) {\n  return (\n${indented}\n  );\n}\n`;
}
