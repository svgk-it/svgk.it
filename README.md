<a href="https://svgk.it">
  <img src=".github/assets/banner.png" alt="svgk.it: brand logos, ready to paste" width="100%">
</a>

<p align="center">
  <b>A free, open source kit of SVG brand logos for developers.</b><br>
  Search it, click it, paste it. Light and dark, icon and wordmark, any colour, any format.
</p>

<p align="center">
  <a href="https://svgk.it"><img src="https://img.shields.io/badge/logos-749-ff6b5f?style=flat-square&labelColor=161616" alt="749 logos"></a>
  <a href="https://svgk.it/api/v1/logos.json"><img src="https://img.shields.io/badge/API-JSON%20·%20open%20CORS-c4a7ff?style=flat-square&labelColor=161616" alt="JSON API"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-7fe0c8?style=flat-square&labelColor=161616" alt="MIT license"></a>
  <a href="CONTRIBUTING.md"><img src="https://img.shields.io/badge/PRs-welcome-ffd38a?style=flat-square&labelColor=161616" alt="PRs welcome"></a>
</p>

<p align="center">
  <a href="https://svgk.it"><b>Open svgk.it</b></a> ·
  <a href="https://svgk.it/docs">API docs</a> ·
  <a href="https://github.com/svgk-it/svgk.it/issues/new?template=logo-request.yml">Request a logo</a> ·
  <a href="CONTRIBUTING.md">Contribute</a>
</p>

<br>

<img src=".github/assets/gallery.png" alt="The svgk.it gallery, filtered to AI logos" width="100%">

## ✦ What you get

<table>
  <tr>
    <td width="33%" valign="top">
      <h3>⌕ Find it fast</h3>
      Press <kbd>/</kbd> and type. Filter by 40+ categories, or see what's new and updated this week. Every view has a shareable URL (<code>?q=</code>, <code>?c=</code>, <code>?logo=</code>).
    </td>
    <td width="33%" valign="top">
      <h3>◐ Light and dark</h3>
      Separate files for light and dark backgrounds, previewed side by side, plus the full wordmark wherever the brand has one.
    </td>
    <td width="33%" valign="top">
      <h3>⧉ Copy any way</h3>
      SVG, React TSX or JSX, data URI, URL, CSS mask class, Tailwind CSS v4 utility, or a ready-made shields.io README badge.
    </td>
  </tr>
  <tr>
    <td width="33%" valign="top">
      <h3>● One colour</h3>
      Turn any logo into a single colour, or <code>currentColor</code> so it follows your text. White details are cut out, not filled in.
    </td>
    <td width="33%" valign="top">
      <h3>▣ Images and favicons</h3>
      PNG and WebP at any size from 16 to 4096 px, Copy PNG, and a favicon pack: <code>.ico</code>, SVG, Apple and Android icons, manifest and the HTML to paste.
    </td>
    <td width="33%" valign="top">
      <h3>↺ Logo history</h3>
      When a brand rebrands, the old logo stays one click away and the new one gets an "updated" tag for 7 days.
    </td>
  </tr>
</table>

<p align="center">
  <img src=".github/assets/panel.png" alt="The logo panel: light and dark previews, version history, colour modes and copy buttons" width="640">
</p>

## ⚡ Use it in 10 seconds

**Hotlink a file.** Every SVG is served with open CORS and long cache headers:

```html
<img src="https://svgk.it/library/github_light.svg" alt="GitHub" width="32" height="32">
```

**Fetch the whole collection:**

```js
const logos = await fetch("https://svgk.it/api/v1/logos.json").then((r) => r.json());
const github = logos.find((logo) => logo.id === "github");
// github.route → { light: "https://svgk.it/library/github_light.svg", dark: "…" }
```

**From the terminal:**

```bash
curl -s https://svgk.it/api/v1/logos.json | jq -r '.[] | select(.categories | index("AI")) | .title'
```

**Make it match your text.** Pick *One colour → Text colour* on the site and copy TSX:

```tsx
<a className="text-zinc-500 hover:text-white">
  <GithubIcon className="size-5" /> {/* fill="currentColor", so it follows the hover */}
</a>
```

## 🔌 API

A static, read-only JSON API. No key, no rate limit, rebuilt on every deploy.

| Endpoint | Returns |
| --- | --- |
| [`/api/v1/logos.json`](https://svgk.it/api/v1/logos.json) | Every logo, with its categories, SVG URLs and dates |
| [`/api/v1/categories.json`](https://svgk.it/api/v1/categories.json) | Every category, with its logo count |

SVG files live under `/library/` (imported), `/extra/` (contributed) and `/history/` (earlier versions, listed in each logo's `history`). All of them send `Access-Control-Allow-Origin: *`. Full field reference: [svgk.it/docs](https://svgk.it/docs).

## 💌 Add a logo

1. Check that it isn't already on [svgk.it](https://svgk.it).
2. Add the SVG to `public/extra/` and an entry to `src/data/additions.json`. Light and dark files and a wordmark are welcome.
3. Open a pull request. [CONTRIBUTING.md](CONTRIBUTING.md) has the details.

Not up for a PR? [Request it](https://github.com/svgk-it/svgk.it/issues/new?template=logo-request.yml) and someone will pick it up.

## 🛠 Development

Requires Node 22.6+ and pnpm.

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm build      # static export to out/
pnpm preview    # build, then serve out/ with Wrangler as production does
```

Built with Next.js 16 (static export), React 19 and Tailwind CSS 4. Exports such as PNG, WebP, ICO, ZIP and one-colour versions are made in the browser, with no server code.

<details>
<summary><b>Updating the imported logos</b></summary>
<br>

The base collection is imported from [svgl](https://github.com/pheralb/svgl) (MIT):

```bash
git clone --depth 1 https://github.com/pheralb/svgl.git ../svgl
pnpm import:svgl ../svgl
```

The script parses svgl's `src/data/svgs.ts` without running it, checks that every referenced file exists with matching case, copies the SVGs to `public/library/`, and writes `src/data/logos.json` and `src/data/source.json` (with the upstream commit).

When an imported logo comes back with different artwork, the script copies the old files to `public/history/<id>/<date>/` and records them in `src/data/history.json`. The site then lists the old version under the logo and shows an "updated" tag. Commit `public/history/` with the import. To keep the history of a direct addition, copy its old files there and add an entry to `history.json` by hand.

Logos contributed directly live in `src/data/additions.json` and `public/extra/`. The import never touches them, and an addition with the same `id` as an imported logo replaces it.

</details>

<details>
<summary><b>Deployment</b></summary>
<br>

The site runs on Cloudflare Workers Static Assets at `svgk.it`, configured in [`wrangler.jsonc`](wrangler.jsonc). No Worker code runs: Cloudflare serves the `out/` folder directly.

```bash
pnpm wrangler login   # once
pnpm run deploy       # build and deploy to production
```

- [`public/_headers`](public/_headers) sets CORS and cache headers for the API and SVG files.
- Unknown paths get `out/404.html`.
- The repository URL in [`src/lib/site.ts`](src/lib/site.ts) drives every GitHub link and "Submit a logo" button.

</details>

## License

The code is [MIT](LICENSE). The base logo collection is imported from svgl under its MIT license; see [NOTICE](NOTICE).

Every logo is a trademark of its owner. Inclusion does not imply endorsement. If you own a brand and want a logo changed or removed, [open an issue](https://github.com/svgk-it/svgk.it/issues/new?template=logo-fix.yml).

<br>

<p align="center">
  <a href="https://svgk.it"><img src="src/app/icon.svg" width="40" height="40" alt="svgk.it"></a><br>
  <sub>Made with love for everyone who has ever hunted for a clean SVG at 2am.</sub>
</p>
