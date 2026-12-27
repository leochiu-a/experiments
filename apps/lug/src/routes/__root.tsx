import { SiteBar } from "@experiments/site-bar";
import { createRootRoute, HeadContent, Outlet, ScriptOnce, Scripts } from "@tanstack/react-router";
import "@fontsource-variable/gabarito/wght.css";
import "@fontsource-variable/instrument-sans/wght.css";
import { Header, Opening } from "@/components/chrome";
import { Lost } from "@/components/lost";
import { Quote } from "@/components/quote";
import { href } from "@/lib/base-path";
import { prePaintScript } from "@/lib/pre-paint";
import "@/styles/base.css";
import "@/styles/chrome.css";
import "@/styles/home.css";
import "@/styles/pages.css";

const DESCRIPTION =
  "Lug: an invented removals firm of fourteen animals who walk everything over. A study of the motion of MindMarket.";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { title: "Lug — removals, entirely on foot" },
      { name: "description", content: DESCRIPTION },
      { name: "theme-color", content: "#ffb22e" },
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
        <Opening />
        <Header />
        <Outlet />
        <Quote />
        <SiteBar
          name="Lug"
          source="apps/lug"
          original={{ name: "mindmarket.com", url: "https://mindmarket.com/" }}
          hideWhile="[data-loading]"
        />
        <Scripts />
      </body>
    </html>
  );
}
