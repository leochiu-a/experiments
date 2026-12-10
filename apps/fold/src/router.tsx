import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

export function getRouter() {
  return createRouter({
    routeTree,
    // The paper's pages end in a slash, as on the original.
    trailingSlash: "always",
    // The roll owns the scroll position: it pushes each page's URL as the reader reaches it, and
    // the router must not reset or restore the scroll when it sees those URLs.
    scrollRestoration: () => false,
  });
}
