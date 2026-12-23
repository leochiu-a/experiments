import { SiteBar } from "@experiments/site-bar";
import { createRootRoute, HeadContent, Outlet, ScriptOnce, Scripts } from "@tanstack/react-router";
import "@fontsource-variable/mona-sans/wdth.css";
import "@fontsource/imperial-script";
import { Curtain } from "@/components/curtain";
import { NotFound } from "@/components/not-found";
import { href } from "@/lib/base-path";
import { prePaintScript } from "@/lib/pre-paint";
import "@/styles/base.css";
import "@/styles/parts.css";
import "@/styles/home.css";
import "@/styles/pages.css";
import "@/styles/still.css";

const DESCRIPTION =
  "Eave: an invented house by the sea whose twenty-five homes are swallow nests. A study of the motion of ERA Residence.";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { title: "Eave — a house for swallows" },
      { name: "description", content: DESCRIPTION },
      { name: "theme-color", content: "#340c24" },
    ],
    links: [
      { rel: "icon", href: href("/favicon.svg"), type: "image/svg+xml" },
      {
        rel: "preload",
        href: href("/fonts/eave-didone.otf"),
        as: "font",
        type: "font/otf",
        crossOrigin: "anonymous",
      },
    ],
  }),
  component: RootDocument,
  notFoundComponent: NotFound,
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
        <Curtain />
        <Outlet />
        <SiteBar
          name="Eave"
          source="apps/eave"
          original={{ name: "era-residence.com", url: "https://www.era-residence.com/" }}
          hideWhile="[data-intro], [data-dialog-open]"
        />
        <Scripts />
      </body>
    </html>
  );
}
