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
    // Each app's own debugger port, so all three can run at once.
    cloudflare({ viteEnvironment: { name: "ssr" }, inspectorPort: 9301 }),
    // One page; its links are #sections of it.
    tanstackStart({ prerender: { enabled: true, crawlLinks: false } }),
    viteReact(),
  ],
});
