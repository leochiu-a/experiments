import { cloudflare } from "@cloudflare/vite-plugin";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  server: { port: 3200, strictPort: true },
  preview: { port: 3200, strictPort: true },
  resolve: { tsconfigPaths: true },
  plugins: [
    // Each app's own debugger port, so all three can run at once.
    cloudflare({ viteEnvironment: { name: "ssr" }, inspectorPort: 9300 }),
    // Only this app's own routes: the experiments' links point at other Workers.
    tanstackStart({ prerender: { enabled: true, crawlLinks: false } }),
    viteReact(),
  ],
});
