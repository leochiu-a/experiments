import { SiteBar } from "@experiments/site-bar";
import { createRootRoute, HeadContent, Outlet, ScriptOnce, Scripts } from "@tanstack/react-router";
import "@fontsource-variable/host-grotesk/wght.css";
import "@fontsource-variable/martian-mono/wght.css";
import { Cover, Header } from "@/components/chrome";
import { Lost } from "@/components/lost";
import { href } from "@/lib/base-path";
import { prePaintScript } from "@/lib/pre-paint";
import "@/styles/base.css";
import "@/styles/chrome.css";
import "@/styles/home.css";
import "@/styles/signal.css";

const DESCRIPTION =
  "Valance: the yard office of an invented toy railway under a bed. Scroll and the evening turns into wires.";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { title: "Valance — the railway under the bed" },
      { name: "description", content: DESCRIPTION },
      { name: "theme-color", content: "#0d1530" },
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
        <Cover />
        <SiteBar
          name="Valance"
          source="apps/valance"
          original={{ name: "terminal-industries.com", url: "https://terminal-industries.com" }}
          hideWhile="[data-loading]"
        />
        <Scripts />
      </body>
    </html>
  );
}
