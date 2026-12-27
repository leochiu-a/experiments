import { SiteBar } from "@experiments/site-bar";
import { createRootRoute, HeadContent, Outlet, ScriptOnce, Scripts } from "@tanstack/react-router";
import { useEffect } from "react";
import "@fontsource-variable/figtree/wght.css";
import "@fontsource/bagel-fat-one/400.css";
import { href } from "@/lib/base-path";
import { prePaintScript } from "@/lib/pre-paint";
import "@/styles/base.css";
import "@/styles/island.css";
import "@/styles/paper.css";

const DESCRIPTION =
  "Drive an electric milk van round a small island: knock over its name, bowl a cheese at ten bottles, deliver six pints before sunrise. A study of Bruno Simon's portfolio.";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { title: "Float: a milk round by land and sea" },
      { name: "description", content: DESCRIPTION },
      { name: "theme-color", content: "#0b1030" },
    ],
    links: [{ rel: "icon", href: href("/favicon.svg"), type: "image/svg+xml" }],
  }),
  component: RootDocument,
  notFoundComponent: Lost,
});

function Lost() {
  // Nothing to wait for here.
  useEffect(() => {
    delete document.documentElement.dataset.loading;
  }, []);
  return (
    <main className="lost">
      <h1>No such door.</h1>
      <p>The van went up and down twice. Nobody here ordered milk.</p>
      <a className="go" href={href("/")}>
        Back to the island
      </a>
    </main>
  );
}

function RootDocument() {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <ScriptOnce>{prePaintScript}</ScriptOnce>
        <HeadContent />
      </head>
      <body>
        <Outlet />
        <SiteBar
          name="Float"
          source="apps/float"
          original={{ name: "bruno-simon.com", url: "https://bruno-simon.com" }}
          hideWhile="[data-loading], [data-driving]"
        />
        <Scripts />
      </body>
    </html>
  );
}
