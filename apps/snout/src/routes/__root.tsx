import { SiteBar } from "@experiments/site-bar";
import { createRootRoute, HeadContent, Outlet, ScriptOnce, Scripts } from "@tanstack/react-router";
import "@fontsource-variable/grandstander/wght.css";
import "@fontsource/bagel-fat-one/latin-400.css";
import { Curtain, Header, Loader, Lost } from "@/components/chrome";
import { href } from "@/lib/base-path";
import { prePaintScript } from "@/lib/pre-paint";
import "@/styles/base.css";
import "@/styles/pages.css";

const DESCRIPTION =
  "Snout: a comic about a star-nosed mole who digs in the wrong direction, drawn by code as you read it.";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { title: "Snout — a comic you dig through" },
      { name: "description", content: DESCRIPTION },
      { name: "theme-color", content: "#ffcf4a" },
    ],
    links: [{ rel: "icon", href: href("/favicon.svg"), type: "image/svg+xml" }],
  }),
  component: RootDocument,
  notFoundComponent: Lost,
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
        <Header />
        <Outlet />
        <Curtain />
        <Loader />
        <SiteBar
          name="Snout"
          source="apps/snout"
          original={{ name: "ponpon-mania.com", url: "https://ponpon-mania.com/" }}
          hideWhile="[data-loading], [data-curtain], [data-shut]"
        />
        <Scripts />
      </body>
    </html>
  );
}
