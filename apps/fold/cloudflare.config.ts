import { defineConfig } from "cf/config";

// Reached through the experiments-home Worker's FOLD service binding.
export default defineConfig({
  worker: {
    name: "experiments-fold",
    compatibilityDate: "2026-12-09",
    compatibilityFlags: ["nodejs_compat"],
    entrypoint: "@tanstack/react-start/server-entry",
    // Vite emits assets for base /fold/ at the root of the output; serve them under it.
    assets: { basePath: "/fold" },
    // Only reachable through home (experiments.leochiu.com/fold/), not on its own workers.dev address.
    workersDev: false,
  },
});
