import { cloudflare } from "@cloudflare/vite-plugin";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { NESTS } from "./src/lib/nests.ts";

const pages = ["/", "/nests/", "/contact/", ...NESTS.map((nest) => `/nests/${nest.no}/`)];

export default defineConfig(({ isPreview }) => ({
  // Served under /eave on the experiments site (apps/site mounts it at assets.basePath).
  base: "/eave/",
  server: { port: 3209, strictPort: true },
  preview: { port: 3209, strictPort: true },
  resolve: { tsconfigPaths: true },
  plugins: [
    cloudflare({
      viteEnvironment: { name: "ssr" },
      // Each app has its own debugger port in dev so all of them can run at once (see apps/orbit).
      inspectorPort: isPreview ? false : 9309,
    }),
    // Every page is known; anything else is the 404, rendered by the Worker.
    tanstackStart({
      prerender: { enabled: true, crawlLinks: false },
      pages: pages.map((path) => ({ path })),
    }),
    viteReact(),
  ],
}));
