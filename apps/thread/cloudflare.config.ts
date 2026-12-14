import { defineConfig } from "cf/config";

// For Vite in dev and build. Deployed as part of the one site Worker, mounted at /thread (apps/site).
export default defineConfig({
  worker: {
    name: "experiments-thread",
    compatibilityDate: "2026-12-09",
    compatibilityFlags: ["nodejs_compat"],
    entrypoint: "@tanstack/react-start/server-entry",
    // Vite emits assets for base /thread/ at the root of the output; serve them under it.
    assets: { basePath: "/thread" },
  },
});
