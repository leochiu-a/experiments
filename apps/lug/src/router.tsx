import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

export function getRouter() {
  return createRouter({
    routeTree,
    trailingSlash: "always",
    scrollRestoration: true,
    defaultPreload: "intent",
    // The browser keeps a picture of the page that leaves; styles/base.css says how the two pass each other.
    defaultViewTransition: { types: ({ pathChanged }) => pathChanged && ["page"] },
  });
}
