# svgk.it

A free, open source kit of SVG brand logos for developers. Search, copy as SVG, TSX, JSX or a data URI, download, or pull everything from a static JSON API.

**Missing a logo?** [Submit it here](https://github.com/svgk-it/svgk.it/issues/new?template=logo-request.yml), or add it yourself: see [CONTRIBUTING.md](CONTRIBUTING.md).

## Features

- Instant search (press `/`) and category filters, with shareable URLs (`?q=`, `?c=`, `?logo=`)
- Light and dark versions where the brand has them, previewed side by side
- Wordmarks alongside icons
- Copy as SVG, typed React component (TSX), JSX, data URI or URL
- Static JSON API: `/api/v1/logos.json`, `/api/v1/categories.json`
- Fully static: `pnpm build` writes a plain `out/` folder for any static host

## Develop

Needs Node 22.6 or newer and pnpm.

```bash
pnpm install
pnpm dev
```

## Updating the logos

The collection comes from [svgl](https://github.com/pheralb/svgl) (MIT). To pull the latest:

```bash
git clone --depth 1 https://github.com/pheralb/svgl.git ../svgl
pnpm import:svgl ../svgl
```

The script reads svgl's `src/data/svgs.ts` as a syntax tree (it never runs it), checks that every referenced file exists with exactly matching case, copies the SVGs to `public/library/`, and writes `src/data/logos.json` and `src/data/source.json` (with the upstream commit).

Logos contributed to svgk.it directly live in `src/data/additions.json` and `public/extra/`. The import never touches them, and an addition with the same `id` as an imported logo replaces it.

## Deploy

```bash
pnpm build   # outputs to out/
```

Upload `out/` to Cloudflare Pages, Netlify, Vercel or GitHub Pages and point `svgk.it` at it.

`public/_headers` adds `Access-Control-Allow-Origin: *` to the API and SVG files so other sites can fetch them. Cloudflare Pages and Netlify read that file; on other hosts, set the same header in their config.

The repository URL in `src/lib/site.ts` drives every GitHub link and "Submit a logo" button.

## Contributing

Requests, new logos and fixes are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

The code in this repository is [MIT](LICENSE). The logo collection is imported from svgl under its MIT license; see [NOTICE](NOTICE).

Every logo is a trademark of its owner. Inclusion does not imply endorsement. If you own a brand and want a logo changed or removed, open an issue.
