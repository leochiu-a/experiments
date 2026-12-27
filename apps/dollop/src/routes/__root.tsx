import { SiteBar } from "@experiments/site-bar";
import { createRootRoute, HeadContent, Outlet, ScriptOnce, Scripts } from "@tanstack/react-router";
import "@fontsource-variable/jost/wght.css";
import { Corner, Cover, Header, Ring, Way } from "@/components/chrome";
import { Lost } from "@/components/lost";
import { useTour } from "@/engine/use-tour";
import { href } from "@/lib/base-path";
import { prePaintScript } from "@/lib/pre-paint";
import "@/styles/base.css";
import "@/styles/chrome.css";
import "@/styles/scenes.css";

const DESCRIPTION =
  "Dollop: an invented mountaineering club for people one centimetre tall, who climb Sunday lunch before it goes cold.";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { title: "Dollop — the club that climbs lunch" },
      { name: "description", content: DESCRIPTION },
      { name: "theme-color", content: "#a3a7b0" },
    ],
    links: [{ rel: "icon", href: href("/favicon.svg"), type: "image/svg+xml" }],
  }),
  component: RootDocument,
  notFoundComponent: Lost,
});

function RootDocument() {
  const host = useTour();
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Once, before the first paint. Not a head `scripts` entry: those run again on client navigation. */}
        <ScriptOnce>{prePaintScript}</ScriptOnce>
        <HeadContent />
      </head>
      <body>
        <div className="sky" ref={host} />
        <Header />
        <Outlet />
        <Way />
        <Corner />
        <Ring />
        <Cover />
        <SiteBar
          name="Dollop"
          source="apps/dollop"
          original={{ name: "mont-fort.com", url: "https://mont-fort.com/" }}
          hideWhile="[data-loading], [data-travel], [data-menu]"
        />
        <Scripts />
      </body>
    </html>
  );
}
