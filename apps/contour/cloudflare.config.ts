import { defineConfig } from "cf/config";

// Reached through the experiments-home Worker's CONTOUR service binding.
export default defineConfig({
  worker: {
    name: "experiments-contour",
    compatibilityDate: "2026-12-09",
    compatibilityFlags: ["nodejs_compat"],
    entrypoint: "@tanstack/react-start/server-entry",
    // Vite emits assets for base /contour/ at the root of the output; serve them under it.
    assets: { basePath: "/contour" },
    // Only reachable through home (experiments.leochiu.com/contour/), not on its own workers.dev address.
    workersDev: false,
  },
});
