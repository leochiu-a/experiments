import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

export function getRouter() {
  return createRouter({
    routeTree,
    trailingSlash: "always",
    // engine/travel.ts puts up a wall, changes the page behind it and starts the new one at its top.
    scrollRestoration: () => false,
  });
}
