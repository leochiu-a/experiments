import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./src/server.ts" with { type: "cf-worker" };

// The site's front door. Each experiment is its own Worker (apps/<name>/cloudflare.config.ts),
// reached over a service binding; src/zones.ts maps their paths to these bindings.
export default defineConfig({
  worker: {
    name: "experiments-home",
    compatibilityDate: "2026-12-09",
    compatibilityFlags: ["nodejs_compat"],
    entrypoint,
    // The site's address. Cloudflare creates the DNS record and certificate on deploy.
    domains: ["experiments.leochiu.com"],
    env: {
      CONTOUR: bindings.worker({ worker: "experiments-contour" }),
      FOLD: bindings.worker({ worker: "experiments-fold" }),
      CRUMB: bindings.worker({ worker: "experiments-crumb" }),
    },
  },
});
