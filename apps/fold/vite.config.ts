import { cloudflare } from "@cloudflare/vite-plugin";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { FontaineTransform } from "fontaine";
import { defineConfig } from "vite";
import { ROLL } from "./src/lib/pages.ts";

export default defineConfig(({ isPreview }) => ({
  // Served under /fold on the experiments site (apps/site mounts it at assets.basePath).
  base: "/fold/",
  server: { port: 3202, strictPort: true },
  preview: { port: 3202, strictPort: true },
  resolve: { tsconfigPaths: true },
  plugins: [
    // Fallback faces sized to each web font's metrics, so the page does not reflow when it swaps in.
    // The fonts' files do not say whether they are serif or sans, so each names its stand-ins.
    FontaineTransform.vite({
      fallbacks: {
        "Newsreader Variable": ["Georgia", "Times New Roman"],
        "Instrument Serif": ["Georgia", "Times New Roman"],
        "Instrument Sans Variable": ["Helvetica Neue", "Arial", "Segoe UI"],
      },
      // Gloock is set at 81% (globals.css), which fontaine does not see; its fallback is written there.
      skipFontFaceGeneration: (name) => name === "Gloock fallback",
    }),
    cloudflare({
      viteEnvironment: { name: "ssr" },
      // In dev, each app has its own debugger port so all three can run at once. Previews get none:
      // the build's prerender starts one too, and a taken port there fails the build.
      inspectorPort: isPreview ? false : 9302,
    }),
    tanstackStart({
      // The pages of the roll; anything else is the spiked page, rendered by the Worker.
      prerender: { enabled: true, crawlLinks: false },
      pages: ROLL.map((page) => ({ path: page.path })),
    }),
    viteReact(),
  ],
}));
