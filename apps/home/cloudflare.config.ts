import { defineConfig } from "cf/config";

// For Vite in dev and build. Deployed as part of the one site Worker, at the root (apps/site).
export default defineConfig({
  worker: {
    name: "experiments-home",
    compatibilityDate: "2026-12-09",
    compatibilityFlags: ["nodejs_compat"],
    entrypoint: "@tanstack/react-start/server-entry",
  },
});
