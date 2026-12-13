import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

export function getRouter() {
  // Every page is its own document (links are plain anchors, as on the original); the pages own
  // their scroll, so the router must not restore it.
  return createRouter({ routeTree, scrollRestoration: () => false });
}
