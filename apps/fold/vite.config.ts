import { cloudflare } from "@cloudflare/vite-plugin";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { ROLL } from "./src/lib/pages.ts";

export default defineConfig({
  // Served under /fold on the experiments site (apps/home/src/zones.ts).
  base: "/fold/",
  server: { port: 3202, strictPort: true },
  preview: { port: 3202, strictPort: true },
  resolve: { tsconfigPaths: true },
  plugins: [
    // Each app's own debugger port, so all three can run at once.
    cloudflare({ viteEnvironment: { name: "ssr" }, inspectorPort: 9302 }),
    tanstackStart({
      // The pages of the roll; anything else is the spiked page, rendered by the Worker.
      prerender: { enabled: true, crawlLinks: false },
      pages: ROLL.map((page) => ({ path: page.path })),
    }),
    viteReact(),
  ],
});
