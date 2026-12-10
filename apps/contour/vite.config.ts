import { cloudflare } from "@cloudflare/vite-plugin";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { FontaineTransform } from "fontaine";
import { defineConfig } from "vite";

export default defineConfig(({ isPreview }) => ({
  // Served under /contour on the experiments site (apps/site mounts it at assets.basePath).
  base: "/contour/",
  server: { port: 3201, strictPort: true },
  preview: { port: 3201, strictPort: true },
  resolve: { tsconfigPaths: true },
  plugins: [
    // Fallback faces sized to each web font's metrics, so the page does not reflow when it swaps in.
    // The fonts' files do not say whether they are serif or sans, so each names its stand-ins.
    FontaineTransform.vite({
      fallbacks: {
        "Fraunces Variable": ["Georgia", "Times New Roman"],
        "Source Serif 4 Variable": ["Georgia", "Times New Roman"],
        "IBM Plex Mono": ["Courier New"],
      },
    }),
    cloudflare({
      viteEnvironment: { name: "ssr" },
      // In dev, each app has its own debugger port so all three can run at once. Previews get none:
      // the build's prerender starts one too, and a taken port there fails the build.
      inspectorPort: isPreview ? false : 9301,
    }),
    // One page; its links are #sections of it.
    tanstackStart({ prerender: { enabled: true, crawlLinks: false } }),
    viteReact(),
  ],
}));
