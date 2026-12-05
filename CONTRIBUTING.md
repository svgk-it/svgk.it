# Contributing to svgk.it

Thanks for helping. There are three ways to contribute.

## Request a logo

[Open a logo request](https://github.com/svgk-it/svgk.it/issues/new?template=logo-request.yml) with the brand's name, website and, if you know one, an official SVG source.

## Add a logo yourself

1. Get the SVG from an official source (a press kit, brand page or the product's own site). Don't trace or redraw logos.
2. Clean it up: remove editor metadata, keep a `viewBox`, and make sure it looks right at small sizes. [SVGOMG](https://jakearchibald.github.io/svgomg/) helps.
3. Save it to `public/extra/`, named after the brand in lower case, for example `public/extra/linear.svg`. If the logo needs separate files for light and dark backgrounds, add `-light` and `-dark` versions: the light file is the one for light backgrounds.
4. Add an entry to `src/data/additions.json`:

   ```json
   {
     "id": "linear",
     "title": "Linear",
     "categories": ["Software"],
     "url": "https://linear.app",
     "route": { "light": "/extra/linear-light.svg", "dark": "/extra/linear-dark.svg" },
     "wordmark": "/extra/linear-wordmark.svg",
     "brandUrl": "https://linear.app/brand",
     "added": "2026-12-05"
   }
   ```

   `route` and `wordmark` take either one path or a `light`/`dark` pair. `wordmark` and `brandUrl` are optional. Set `added` to today's date (YYYY-MM-DD): the logo then shows a pink "new" tag for 7 days. If you replace the artwork of a logo that is already on the site, keep the old files: see "Updating the logos" in the README. Use a category that already exists on the site where you can.
5. Run `pnpm dev`, check the logo in the gallery and its panel, then open a pull request.

Logos in `additions.json` are never touched by the svgl import. An entry with the same `id` as an imported logo replaces it, which is how to fix an imported logo.

## Fix a logo

Use **Report a problem** on the logo's panel, or [open a fix issue](https://github.com/svgk-it/svgk.it/issues/new?template=logo-fix.yml). Pull requests that replace a logo via `additions.json` are welcome too.

## Brand owners

If you own a brand and want its logo changed or removed, open a fix issue and choose "I own this brand". It will be handled quickly.

## Code

The site is Next.js with Tailwind and is fully static. `pnpm dev` runs it, and `pnpm build && pnpm lint` must pass before a pull request.
