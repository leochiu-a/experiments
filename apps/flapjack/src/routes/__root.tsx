import { SiteBar } from "@experiments/site-bar";
import { createRootRoute, HeadContent, Outlet, ScriptOnce, Scripts } from "@tanstack/react-router";
import "@fontsource-variable/inter-tight";
import "@fontsource-variable/sometype-mono";
import { Chrome } from "@/components/chrome";
import { NotFound } from "@/components/pages";
import { href } from "@/lib/base-path";
import { prePaintScript } from "@/lib/pre-paint";
import "@/styles/base.css";
import "@/styles/chrome.css";
import "@/styles/home.css";
import "@/styles/pages.css";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { title: "Flapjack — boards that flip" },
      {
        name: "description",
        content:
          "Flapjack: an invented workshop for flip-dot boards. A study of the motion of Lama Lama's own site.",
      },
      { name: "theme-color", content: "#1a1c1c" },
    ],
    links: [{ rel: "icon", href: href("/favicon.svg"), type: "image/svg+xml" }],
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
        <Chrome />
        <Outlet />
        <SiteBar
          name="Flapjack"
          source="apps/flapjack"
          original={{ name: "lamalama.com", url: "https://lamalama.com/" }}
          bottom="var(--site-bar)"
          hideWhile="[data-intro], [data-dialog-open]"
        />
        <Scripts />
      </body>
    </html>
  );
}
