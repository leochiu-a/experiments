import { SiteBar } from "@experiments/site-bar";
import { createRootRoute, HeadContent, Outlet, ScriptOnce, Scripts } from "@tanstack/react-router";
import "@fontsource/forum/latin-400.css";
import "@fontsource/michroma/latin-400.css";
import { Page } from "@/components/chrome";
import { Lost } from "@/components/notes";
import { Overture } from "@/components/overture";
import { href } from "@/lib/base-path";
import { prePaintScript } from "@/lib/pre-paint";
import "@/styles/base.css";
import "@/styles/parts.css";
import "@/styles/home.css";
import "@/styles/pages.css";
import "@/styles/still.css";

const DESCRIPTION =
  "Tethera: an invented hill lodge where counted sheep go to rest, woven out of upright threads. A study of the motion of Son Daven.";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { title: "Tethera — a rest house for counted sheep" },
      { name: "description", content: DESCRIPTION },
      { name: "theme-color", content: "#291e2c" },
    ],
    links: [{ rel: "icon", href: href("/favicon.svg"), type: "image/svg+xml" }],
  }),
  component: RootDocument,
  notFoundComponent: () => (
    <Page name="lost">
      <Lost />
    </Page>
  ),
});

function RootDocument() {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Once, before the first paint. Not a head `scripts` entry: those run again on client navigation. */}
        <ScriptOnce>{prePaintScript}</ScriptOnce>
        <HeadContent />
      </head>
      <body>
        <Overture />
        <Outlet />
        <SiteBar
          name="Tethera"
          source="apps/tethera"
          original={{ name: "sondaven.com", url: "https://sondaven.com/en" }}
          hideWhile="[data-intro], [data-dialog-open]"
        />
        <Scripts />
      </body>
    </html>
  );
}
