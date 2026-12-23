import { defineConfig } from "cf/config";

// For Vite in dev and build. Deployed as part of the one site Worker, mounted at /flapjack (apps/site).
export default defineConfig({
  worker: {
    name: "experiments-flapjack",
    compatibilityDate: "2026-12-09",
    compatibilityFlags: ["nodejs_compat"],
    entrypoint: "@tanstack/react-start/server-entry",
    // Vite emits assets for base /flapjack/ at the root of the output; serve them under it.
    assets: { basePath: "/flapjack" },
  },
});
