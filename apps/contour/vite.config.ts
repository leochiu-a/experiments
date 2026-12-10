import { cloudflare } from "@cloudflare/vite-plugin";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  // Served under /contour on the experiments site (apps/home/src/zones.ts).
  base: "/contour/",
  server: { port: 3201, strictPort: true },
  preview: { port: 3201, strictPort: true },
  resolve: { tsconfigPaths: true },
  plugins: [
    cloudflare({ viteEnvironment: { name: "ssr" } }),
    // One page; its links are #sections of it.
    tanstackStart({ prerender: { enabled: true, crawlLinks: false } }),
    viteReact(),
  ],
});
