import { cloudflare } from "@cloudflare/vite-plugin";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig(({ isPreview }) => ({
  // Served under /orbit on the experiments site (apps/site mounts it at assets.basePath).
  base: "/orbit/",
  server: { port: 3204, strictPort: true },
  preview: { port: 3204, strictPort: true },
  resolve: { tsconfigPaths: true },
  plugins: [
    cloudflare({
      viteEnvironment: { name: "ssr" },
      // In dev, each app has its own debugger port so all of them can run at once. Previews get none:
      // the build's prerender starts one too, and a taken port there fails the build.
      inspectorPort: isPreview ? false : 9304,
    }),
    // Three pages; anything else is the 404, rendered by the Worker.
    tanstackStart({
      prerender: { enabled: true, crawlLinks: false },
      pages: [{ path: "/" }, { path: "/profile" }, { path: "/connect" }],
    }),
    viteReact(),
  ],
}));
