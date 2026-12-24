import { SiteBar } from "@experiments/site-bar";
import { createRootRoute, HeadContent, Outlet, ScriptOnce, Scripts } from "@tanstack/react-router";
import "@fontsource/rammetto-one/400.css";
import "@fontsource-variable/atkinson-hyperlegible-next/wght.css";
import { href } from "@/lib/base-path";
import { prePaintScript } from "@/lib/pre-paint";
import "@/styles/beach.css";
import "@/styles/still.css";

const DESCRIPTION =
  "Scroll lowers the sea. What it uncovers gets older the further out it goes, and at low water the tide turns.";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { title: "Wrack: the sea left, you stayed" },
      { name: "description", content: DESCRIPTION },
      { name: "theme-color", content: "#0b3a35" },
    ],
    links: [{ rel: "icon", href: href("/favicon.svg"), type: "image/svg+xml" }],
  }),
  component: RootDocument,
  notFoundComponent: () => (
    <main className="lost">
      <h1 className="cut">Not washed up yet.</h1>
      <a className="plate" href={href("/")}>
        Back to the beach
      </a>
    </main>
  ),
});

function RootDocument() {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <ScriptOnce>{prePaintScript}</ScriptOnce>
        <HeadContent />
      </head>
      <body>
        <Outlet />
        <SiteBar name="Wrack" source="apps/wrack" hideWhile="[data-loading]" />
        <Scripts />
      </body>
    </html>
  );
}
