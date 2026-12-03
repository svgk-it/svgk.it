import type { NextConfig } from "next";

// svgk.it is a fully static site: `pnpm build` writes everything to `out/`,
// which any static host (Cloudflare Pages, Vercel, Netlify, GitHub Pages) can serve.
// Cache Components and Partial Prefetching are not supported with static export.
const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
