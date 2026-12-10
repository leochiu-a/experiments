import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The experiments' paths are passed to their zones by src/proxy.ts exactly as requested. Each
  // zone keeps its own trailing-slash policy (fold uses one, Contour does not), so this app must
  // not add or strip a slash first: that would bounce /fold/web/ between the two.
  skipTrailingSlashRedirect: true,
};

export default nextConfig;
