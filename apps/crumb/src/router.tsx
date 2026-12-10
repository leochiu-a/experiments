import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

export function getRouter() {
  // The story's ScrollTrigger owns the scroll position; the router must not restore it.
  return createRouter({ routeTree, scrollRestoration: () => false });
}
