import { cloudflare } from "@cloudflare/vite-plugin";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { NOTES } from "./src/lib/notes.ts";
import { PIECES } from "./src/lib/pieces.ts";

const pages = [
  "/",
  "/products/",
  ...PIECES.map(({ slug }) => `/products/${slug}/`),
  ...NOTES.map(({ slug }) => `/journal/${slug}/`),
];

export default defineConfig(({ isPreview }) => ({
  // Served under /umbel on the experiments site (apps/site mounts it at assets.basePath).
  base: "/umbel/",
  server: { port: 3212, strictPort: true },
  preview: { port: 3212, strictPort: true },
  resolve: { tsconfigPaths: true },
  plugins: [
    cloudflare({
      viteEnvironment: { name: "ssr" },
      // Each app has its own debugger port in dev so all of them can run at once (see apps/orbit).
      inspectorPort: isPreview ? false : 9312,
    }),
    // Every page is known; anything else is the 404, rendered by the Worker.
    tanstackStart({
      prerender: { enabled: true, crawlLinks: false },
      pages: pages.map((path) => ({ path })),
    }),
    viteReact(),
  ],
}));
