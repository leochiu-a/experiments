import { cloudflare } from "@cloudflare/vite-plugin";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig(({ isPreview }) => ({
  // Served under /crumb on the experiments site (apps/site mounts it at assets.basePath).
  base: "/crumb/",
  server: { port: 3203, strictPort: true },
  preview: { port: 3203, strictPort: true },
  resolve: { tsconfigPaths: true },
  plugins: [
    cloudflare({
      viteEnvironment: { name: "ssr" },
      // In dev, each app has its own debugger port so all of them can run at once. Previews get none:
      // the build's prerender starts one too, and a taken port there fails the build.
      inspectorPort: isPreview ? false : 9303,
    }),
    // One page.
    tanstackStart({ prerender: { enabled: true, crawlLinks: false } }),
    viteReact(),
  ],
}));
