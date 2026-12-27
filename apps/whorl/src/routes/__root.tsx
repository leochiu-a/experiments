import { SiteBar } from "@experiments/site-bar";
import { createRootRoute, HeadContent, Outlet, ScriptOnce, Scripts } from "@tanstack/react-router";
import "@fontsource-variable/archivo/wdth.css";
import "@fontsource/elsie/latin-400.css";
import { Contours, Cover, Header } from "@/components/chrome";
import { Lost } from "@/components/lost";
import { href } from "@/lib/base-path";
import { prePaintScript } from "@/lib/pre-paint";
import "@/styles/base.css";
import "@/styles/chrome.css";
import "@/styles/home.css";
import "@/styles/wall.css";

const DESCRIPTION =
  "Whorl: the home page of Otis, an invented snail who races along garden walls. A study of the motion of landonorris.com.";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { title: "Otis Whorl — wall racer, garden snail" },
      { name: "description", content: DESCRIPTION },
      { name: "theme-color", content: "#ff6db4" },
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
        <Contours />
        <Header />
        <Outlet />
        <Cover />
        <SiteBar
          name="Whorl"
          source="apps/whorl"
          original={{ name: "landonorris.com", url: "https://landonorris.com/" }}
          hideWhile="[data-loading], [data-covered], [data-menu]"
        />
        <Scripts />
      </body>
    </html>
  );
}
