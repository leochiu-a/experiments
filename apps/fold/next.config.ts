import type { NextConfig } from "next";

// Served at /fold on the experiments site (the home zone rewrites the path here).
const basePath = "/fold";

const nextConfig: NextConfig = {
  basePath,
  // Raw <a href>, fetch and history paths are not prefixed by Next; code reads the prefix from here.
  env: { BASE_PATH: basePath },
  trailingSlash: true,
  cacheComponents: true,
  partialPrefetching: true,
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
