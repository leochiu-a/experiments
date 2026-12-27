import { SiteBar } from "@experiments/site-bar";
import { createRootRoute, HeadContent, Outlet, ScriptOnce, Scripts } from "@tanstack/react-router";
import "@fontsource-variable/instrument-sans/wght.css";
import "@fontsource-variable/newsreader/opsz.css";
import "@fontsource-variable/newsreader/opsz-italic.css";
import { Lost } from "@/components/lost";
import { href } from "@/lib/base-path";
import { prePaintScript } from "@/lib/pre-paint";
import "@/styles/base.css";
import "@/styles/chrome.css";
import "@/styles/scenes.css";

const DESCRIPTION =
  "Lent: the register of sixty years of borrowing on Pottle Row, an invented street. Scroll and see where the blue casserole went.";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { title: "Lent — the register of Pottle Row" },
      { name: "description", content: DESCRIPTION },
      { name: "theme-color", content: "#ffffff" },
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
        <Outlet />
        <SiteBar
          name="Lent"
          source="apps/lent"
          original={{ name: "getty.edu/tracingart", url: "https://www.getty.edu/tracingart/" }}
          hideWhile="[data-loading], [data-opening]"
        />
        <Scripts />
      </body>
    </html>
  );
}
