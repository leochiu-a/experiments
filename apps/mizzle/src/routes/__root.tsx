import { SiteBar } from "@experiments/site-bar";
import { createRootRoute, HeadContent, Outlet, ScriptOnce, Scripts } from "@tanstack/react-router";
import "@fontsource/bai-jamjuree/latin-400.css";
import "@fontsource/bai-jamjuree/latin-600.css";
import "@fontsource-variable/sometype-mono";
import { Foot, Header } from "@/components/chrome";
import { Lost } from "@/components/lost";
import { href } from "@/lib/base-path";
import { prePaintScript } from "@/lib/pre-paint";
import "@/styles/base.css";
import "@/styles/stage.css";
import "@/styles/desk.css";
import "@/styles/end.css";

const DESCRIPTION = "Mizzle: an invented machine that makes weather indoors, taken apart by one scroll.";

declare module "react" {
  // Custom properties in style={{ "--c": … }}.
  interface CSSProperties {
    [name: `--${string}`]: string | number | undefined;
  }
}

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { title: "Mizzle — indoor weather, made to order" },
      { name: "description", content: DESCRIPTION },
      { name: "theme-color", content: "#151412" },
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
        <Foot />
        <SiteBar
          name="Mizzle"
          source="apps/mizzle"
          original={{ name: "animejs.com", url: "https://animejs.com/" }}
          hideWhile="[data-loading], [data-desk]"
        />
        <Scripts />
      </body>
    </html>
  );
}
