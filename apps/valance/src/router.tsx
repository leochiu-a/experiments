import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

export function getRouter() {
  return createRouter({
    routeTree,
    trailingSlash: "always",
    scrollRestoration: true,
    defaultPreload: "intent",
    // A short cross-fade (styles/base.css). It also covers the jump to another place on a page of 17,000 px;
    // Lenis has its own handling of such links, and the two undo each other.
    defaultViewTransition: true,
  });
}
