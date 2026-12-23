import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

export function getRouter() {
  return createRouter({
    routeTree,
    trailingSlash: "always",
    // engine/travel.ts fades the old page out and puts the new one at its top.
    scrollRestoration: () => false,
  });
}
