import { cloudflare } from "@cloudflare/vite-plugin";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig(({ isPreview }) => ({
  // Served under /snout on the experiments site (apps/site mounts it at assets.basePath).
  base: "/snout/",
  server: { port: 3220, strictPort: true },
  preview: { port: 3220, strictPort: true },
  resolve: { tsconfigPaths: true },
  plugins: [
    cloudflare({
      viteEnvironment: { name: "ssr" },
      // Each app has its own debugger port in dev so all of them can run at once (see apps/orbit).
      inspectorPort: isPreview ? false : 9320,
    }),
    // Every page is known; anything else is the 404, rendered by the Worker.
    tanstackStart({
      prerender: { enabled: true, crawlLinks: false },
      pages: [{ path: "/" }, { path: "/chapters/" }, { path: "/chapters/1/" }, { path: "/about/" }],
    }),
    viteReact(),
  ],
}));
