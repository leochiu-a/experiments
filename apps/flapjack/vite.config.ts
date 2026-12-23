import { cloudflare } from "@cloudflare/vite-plugin";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { PROJECTS } from "./src/lib/projects.ts";
import { SERVICES } from "./src/lib/services.ts";

const pages = [
  "/",
  "/work/",
  ...PROJECTS.map(({ slug }) => `/work/${slug}/`),
  ...SERVICES.map(({ slug }) => `/services/${slug}/`),
];

export default defineConfig(({ isPreview }) => ({
  // Served under /flapjack on the experiments site (apps/site mounts it at assets.basePath).
  base: "/flapjack/",
  server: { port: 3210, strictPort: true },
  preview: { port: 3210, strictPort: true },
  resolve: { tsconfigPaths: true },
  plugins: [
    cloudflare({
      viteEnvironment: { name: "ssr" },
      // Each app has its own debugger port in dev so all of them can run at once (see apps/orbit).
      inspectorPort: isPreview ? false : 9310,
    }),
    // Every page is known; anything else is the 404, rendered by the Worker.
    tanstackStart({
      prerender: { enabled: true, crawlLinks: false },
      pages: pages.map((path) => ({ path })),
    }),
    viteReact(),
  ],
}));
