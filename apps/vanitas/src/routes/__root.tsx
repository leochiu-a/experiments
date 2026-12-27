import { SiteBar } from "@experiments/site-bar";
import { createRootRoute, HeadContent, Outlet, ScriptOnce, Scripts } from "@tanstack/react-router";
import { useEffect } from "react";
import "@fontsource-variable/hanken-grotesk/wght.css";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/pinyon-script/400.css";
import { href } from "@/lib/base-path";
import { prePaintScript } from "@/lib/pre-paint";
import "@/styles/edition.css";
import "@/styles/demos.css";
import "@/styles/still.css";

const DESCRIPTION =
  "Release notes for a candle, a bowl of fruit, a glass, a watch, some flowers and a skull. Seven paintings that turn into each other as you scroll.";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { title: "Vanitas: The Still Life Edition" },
      { name: "description", content: DESCRIPTION },
      { name: "theme-color", content: "#0b0a09" },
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
      <h1>This one was never painted.</h1>
      <p>There is a nail in the wall and a paler square where it would have been.</p>
      <a className="solid" href={href("/")}>
        Back to the edition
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
          name="Vanitas"
          source="apps/vanitas"
          original={{ name: "shopify.com/editions", url: "https://www.shopify.com/editions/winter2026" }}
          hideWhile="[data-loading]"
        />
        <Scripts />
      </body>
    </html>
  );
}
