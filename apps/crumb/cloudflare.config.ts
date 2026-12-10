import { defineConfig } from "cf/config";

// Reached through the experiments-home Worker's CRUMB service binding.
export default defineConfig({
  worker: {
    name: "experiments-crumb",
    compatibilityDate: "2026-12-09",
    compatibilityFlags: ["nodejs_compat"],
    entrypoint: "@tanstack/react-start/server-entry",
    // Vite emits assets for base /crumb/ at the root of the output; serve them under it.
    assets: { basePath: "/crumb" },
    // Only reachable through home (experiments.leochiu.com/crumb/), not on its own workers.dev address.
    workersDev: false,
  },
});
