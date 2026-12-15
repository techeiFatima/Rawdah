import type { NextConfig } from "next";

// Set PAGES_BASE_PATH (e.g. "/Rawdah") to build a static copy for GitHub Pages.
const basePath = process.env.PAGES_BASE_PATH || "";
const staticExport = !!process.env.PAGES_BASE_PATH;

const nextConfig: NextConfig = {
  ...(staticExport ? { output: "export" as const, basePath, trailingSlash: true } : {}),
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  // Static export does not support Cache Components yet, so it is off for that build.
  cacheComponents: !staticExport,
  partialPrefetching: !staticExport,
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
