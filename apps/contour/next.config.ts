import type { NextConfig } from "next";

// Served at /contour on the experiments site (the home zone rewrites the path here).
const basePath = "/contour";

const nextConfig: NextConfig = {
  basePath,
  // Raw <a href> and fetch paths are not prefixed by Next; code reads the prefix from here.
  env: { BASE_PATH: basePath },
  cacheComponents: true,
  partialPrefetching: true,
};

export default nextConfig;
