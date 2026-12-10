import { SiteBar } from "@experiments/site-bar";
import { createRootRoute, HeadContent, Link, Outlet, ScriptOnce, Scripts } from "@tanstack/react-router";
import "@fontsource-variable/fraunces/full.css";
import "@fontsource-variable/fraunces/full-italic.css";
import "@fontsource-variable/source-serif-4/opsz.css";
import "@fontsource-variable/source-serif-4/opsz-italic.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import { Nav } from "@/components/Nav";
import { BASE_PATH } from "@/lib/base-path";
import { prePaintScript } from "@/lib/pre-paint";
import "@/styles/globals.css";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Contour — An atlas of the Varden Range" },
      { name: "description", content: "A trail atlas of the Varden Range: maps, the Ridge Route in relief, trail profiles and conditions." },
    ],
    links: [{ rel: "icon", href: `${BASE_PATH}/favicon.ico` }],
  }),
  component: RootDocument,
  notFoundComponent: NotFound,
});

function RootDocument() {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Once, before the first paint. Not a head `scripts` entry: those run again on client navigation. */}
        <ScriptOnce>{prePaintScript([`${BASE_PATH}/`])}</ScriptOnce>
        <HeadContent />
      </head>
      <body>
        <Nav />
        <Outlet />
        <SiteBar name="Contour" source="apps/contour" hideWhile="[data-intro]" />
        <Scripts />
      </body>
    </html>
  );
}

function NotFound() {
  return (
    <main className="lost">
      <section className="section lost-body">
        <p className="lost-code">404 · off the map</p>
        <h1>This sheet was never surveyed.</h1>
        <p>
          The page you asked for lies outside the Varden Range. Head back to the <Link to="/">trailhead</Link>.
        </p>
      </section>
    </main>
  );
}
