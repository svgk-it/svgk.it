# svgk.it

A free, open source kit of SVG brand logos for developers.

**[svgk.it](https://svgk.it)** · [Request a logo](https://github.com/svgk-it/svgk.it/issues/new?template=logo-request.yml) · [Contribute](CONTRIBUTING.md)

## Features

- Instant search (press `/`) and category filters, with shareable URLs (`?q=`, `?c=`, `?logo=`)
- Light and dark variants, previewed side by side
- Wordmarks alongside icons
- Copy as SVG, TSX, JSX, data URI or URL, or download the file
- One-colour versions in any colour, or `currentColor` so a logo takes the colour of the text around it (white parts are cut out, not filled)
- CSS mask classes, Tailwind CSS v4 utilities and shields.io README badges
- PNG and WebP at any size, and a favicon pack (`favicon.ico`, `icon.svg`, Apple and Android icons, manifest and HTML)
- Logo history: when a brand changes its logo, the old version stays available and the logo shows an "updated" tag for 7 days
- Static JSON API with open CORS

## API

| Endpoint | Returns |
| --- | --- |
| [`/api/v1/logos.json`](https://svgk.it/api/v1/logos.json) | Every logo, with its categories and SVG URLs |
| [`/api/v1/categories.json`](https://svgk.it/api/v1/categories.json) | Every category, with its logo count |

SVG files live under `/library/` (imported), `/extra/` (contributed) and `/history/` (earlier versions, listed in each logo's `history`). All of them send `Access-Control-Allow-Origin: *`, so any site can fetch them.

## Development

Requires Node 22.6+ and pnpm.

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm build      # static export to out/
pnpm preview    # build, then serve out/ with Wrangler as production does
```

## Updating the logos

The collection is imported from [svgl](https://github.com/pheralb/svgl) (MIT):

```bash
git clone --depth 1 https://github.com/pheralb/svgl.git ../svgl
pnpm import:svgl ../svgl
```

The script parses svgl's `src/data/svgs.ts` without running it, checks that every referenced file exists with matching case, copies the SVGs to `public/library/`, and writes `src/data/logos.json` and `src/data/source.json` (with the upstream commit).

When an imported logo comes back with different artwork, the script copies the old files to `public/history/<id>/<date>/` and records them in `src/data/history.json`. The site then lists the old version under the logo and shows an "updated" tag. Commit `public/history/` with the import. To keep the history of a direct addition, copy its old files there and add an entry to `history.json` by hand.

Logos contributed directly live in `src/data/additions.json` and `public/extra/`. The import never touches them, and an addition with the same `id` as an imported logo replaces it.

## Deployment

The site runs on Cloudflare Workers Static Assets at `svgk.it`, configured in [`wrangler.jsonc`](wrangler.jsonc). No Worker code runs: Cloudflare serves the `out/` folder directly.

```bash
pnpm wrangler login   # once
pnpm run deploy       # build and deploy to production
```

- [`public/_headers`](public/_headers) sets CORS and cache headers for the API and SVG files.
- Unknown paths get `out/404.html`.
- The repository URL in [`src/lib/site.ts`](src/lib/site.ts) drives every GitHub link and "Submit a logo" button.

## License

The code is [MIT](LICENSE). The logo collection is imported from svgl under its MIT license; see [NOTICE](NOTICE).

Every logo is a trademark of its owner. Inclusion does not imply endorsement. If you own a brand and want a logo changed or removed, [open an issue](https://github.com/svgk-it/svgk.it/issues/new?template=logo-fix.yml).
