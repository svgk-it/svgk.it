/**
 * Imports the logo collection from a local checkout of svgl (https://github.com/pheralb/svgl, MIT).
 *
 *   git clone --depth 1 https://github.com/pheralb/svgl.git ../svgl
 *   pnpm import:svgl ../svgl
 *
 * svgl's `src/data/svgs.ts` is parsed as a TypeScript AST and read as plain data.
 * It is never executed. Every referenced file is checked with an exact-case match
 * (Windows and macOS hide case mismatches that 404 on a Linux host), then copied to
 * `public/library/`. The script is safe to re-run: it rebuilds the output each time.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

type Themed = { light: string; dark: string };
type Asset = string | Themed;

export interface Logo {
  id: string;
  title: string;
  categories: string[];
  url: string;
  route: Asset;
  wordmark?: Asset;
  brandUrl?: string;
}

const root = path.resolve(import.meta.dirname, "..");
const repoArg = process.argv[2];
if (!repoArg) {
  console.error("Usage: pnpm import:svgl <path-to-svgl-checkout>");
  process.exit(1);
}
const repo = path.resolve(repoArg);
const dataFile = path.join(repo, "src/data/svgs.ts");
const libraryDir = path.join(repo, "static/library");

for (const p of [dataFile, libraryDir]) {
  if (!fs.existsSync(p)) {
    console.error(`Not found: ${p}`);
    process.exit(1);
  }
}

// ---------- Parse svgs.ts as data ----------

type Json = string | number | boolean | null | Json[] | { [k: string]: Json };

const source = ts.createSourceFile(dataFile, fs.readFileSync(dataFile, "utf8"), ts.ScriptTarget.Latest, true);

function where(node: ts.Node) {
  const { line, character } = source.getLineAndCharacterOfPosition(node.getStart());
  return `svgs.ts:${line + 1}:${character + 1}`;
}

function toJson(node: ts.Node): Json {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
  if (ts.isNumericLiteral(node)) return Number(node.text);
  if (node.kind === ts.SyntaxKind.TrueKeyword) return true;
  if (node.kind === ts.SyntaxKind.FalseKeyword) return false;
  if (node.kind === ts.SyntaxKind.NullKeyword) return null;
  if (ts.isAsExpression(node) || ts.isSatisfiesExpression(node) || ts.isParenthesizedExpression(node)) {
    return toJson(node.expression);
  }
  if (ts.isArrayLiteralExpression(node)) return node.elements.map(toJson);
  if (ts.isObjectLiteralExpression(node)) {
    const out: Record<string, Json> = {};
    for (const prop of node.properties) {
      if (!ts.isPropertyAssignment(prop)) throw new Error(`Unsupported property at ${where(prop)}`);
      const name = prop.name;
      const key = ts.isIdentifier(name) || ts.isStringLiteral(name) ? name.text : null;
      if (key === null) throw new Error(`Unsupported key at ${where(prop)}`);
      out[key] = toJson(prop.initializer);
    }
    return out;
  }
  throw new Error(`Unsupported value (${ts.SyntaxKind[node.kind]}) at ${where(node)}`);
}

let raw: Json[] | null = null;
source.forEachChild(function visit(node) {
  if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.name.text === "svgs" && node.initializer) {
    const value = toJson(node.initializer);
    if (!Array.isArray(value)) throw new Error("`svgs` is not an array");
    raw = value;
  }
  node.forEachChild(visit);
});
if (!raw) throw new Error("Could not find `export const svgs = [...]` in svgs.ts");
const entries = raw as Json[];

// ---------- Normalise ----------

const filesOnDisk = new Set(fs.readdirSync(libraryDir));
const missing: string[] = [];
const used = new Set<string>();

function checkFile(route: string, title: string): string {
  // A few upstream entries omit the leading slash ("library/x.svg"); accept both.
  const match = /^\/?library\/(.+)$/.exec(route.trim());
  if (!match) throw new Error(`Unexpected route "${route}" for ${title}`);
  const file = match[1];
  if (file.includes("/") || file.includes("\\") || file.includes("..")) throw new Error(`Unsafe route "${route}" for ${title}`);
  if (!filesOnDisk.has(file)) missing.push(`${title}: ${route}`);
  used.add(file);
  return `/library/${file}`;
}

function asset(value: Json | undefined, title: string): Asset | undefined {
  if (value === undefined || value === null || value === "") return undefined;
  if (typeof value === "string") return checkFile(value, title);
  if (typeof value === "object" && !Array.isArray(value) && typeof value.light === "string" && typeof value.dark === "string") {
    return { light: checkFile(value.light, title), dark: checkFile(value.dark, title) };
  }
  throw new Error(`Unexpected asset shape for ${title}: ${JSON.stringify(value)}`);
}

function slugify(s: string) {
  return s
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\+/g, "-plus")
    .replace(/&/g, "-and-")
    .replace(/\./g, "-")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const ids = new Set<string>();
const logos: Logo[] = entries.map((entry) => {
  if (typeof entry !== "object" || entry === null || Array.isArray(entry)) throw new Error("Entry is not an object");
  const title = String(entry.title ?? "").trim();
  if (!title) throw new Error(`Entry without title: ${JSON.stringify(entry)}`);

  const cat = entry.category;
  const categories = (Array.isArray(cat) ? cat : [cat]).filter((c): c is string => typeof c === "string" && c.length > 0);

  let id = slugify(title) || "logo";
  if (ids.has(id)) {
    let n = 2;
    while (ids.has(`${id}-${n}`)) n++;
    id = `${id}-${n}`;
  }
  ids.add(id);

  const route = asset(entry.route, title);
  if (!route) throw new Error(`Entry without route: ${title}`);

  const logo: Logo = {
    id,
    title,
    categories,
    url: typeof entry.url === "string" ? entry.url : "",
    route,
  };
  const wordmark = asset(entry.wordmark, title);
  if (wordmark) logo.wordmark = wordmark;
  if (typeof entry.brandUrl === "string" && entry.brandUrl) logo.brandUrl = entry.brandUrl;
  // svgl-specific fields (id, subTitle, loftlyyUrl, shadcnCommand) are dropped on purpose.
  return logo;
});

if (missing.length) {
  console.error(`\n${missing.length} referenced file(s) are missing (exact-case match):`);
  for (const m of missing) console.error(`  - ${m}`);
  process.exit(1);
}

logos.sort((a, b) => a.title.localeCompare(b.title, "en", { sensitivity: "base" }));

// ---------- Write output ----------

const outLibrary = path.join(root, "public/library");
fs.rmSync(outLibrary, { recursive: true, force: true });
fs.mkdirSync(outLibrary, { recursive: true });
for (const file of used) fs.copyFileSync(path.join(libraryDir, file), path.join(outLibrary, file));

let commit = "unknown";
try {
  commit = execFileSync("git", ["-C", repo, "rev-parse", "HEAD"], { encoding: "utf8" }).trim();
} catch {
  /* not a git checkout */
}

const dataDir = path.join(root, "src/data");
fs.mkdirSync(dataDir, { recursive: true });
fs.writeFileSync(path.join(dataDir, "logos.json"), JSON.stringify(logos, null, 2) + "\n");
fs.writeFileSync(
  path.join(dataDir, "source.json"),
  JSON.stringify(
    {
      name: "svgl",
      repository: "https://github.com/pheralb/svgl",
      license: "MIT",
      commit,
      importedAt: new Date().toISOString(),
      logos: logos.length,
      files: used.size,
    },
    null,
    2,
  ) + "\n",
);

const unused = [...filesOnDisk].filter((f) => f.endsWith(".svg") && !used.has(f));
console.log(`Imported ${logos.length} logos, copied ${used.size} SVG files from svgl@${commit.slice(0, 7)}.`);
console.log(`${filesOnDisk.size} files in svgl's library, ${unused.length} not referenced by any entry (skipped).`);
