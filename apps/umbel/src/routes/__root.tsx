import { SiteBar } from "@experiments/site-bar";
import { createRootRoute, HeadContent, Outlet, ScriptOnce, Scripts } from "@tanstack/react-router";
import "@fontsource-variable/figtree/wght.css";
import { Header, Page } from "@/components/chrome";
import { Lost } from "@/components/note";
import { href } from "@/lib/base-path";
import { prePaintScript } from "@/lib/pre-paint";
import "@/styles/base.css";
import "@/styles/parts.css";
import "@/styles/home.css";
import "@/styles/pages.css";
import "@/styles/still.css";

const DESCRIPTION =
  "Umbel: an invented workshop that makes benches, lamps and signs for the small visitors of a garden. A study of the motion of Floema.";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { title: "Umbel — furniture for the small" },
      { name: "description", content: DESCRIPTION },
      { name: "theme-color", content: "#f2efea" },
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
        <Header />
        <Outlet />
        <SiteBar
          name="Umbel"
          source="apps/umbel"
          original={{ name: "floema.com", url: "https://www.floema.com/en" }}
          hideWhile="[data-loading]"
        />
        <Scripts />
      </body>
    </html>
  );
}
