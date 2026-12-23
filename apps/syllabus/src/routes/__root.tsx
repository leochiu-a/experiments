import { SiteBar } from "@experiments/site-bar";
import {
  createRootRoute,
  HeadContent,
  Outlet,
  ScriptOnce,
  Scripts,
  useLocation,
} from "@tanstack/react-router";
import "@fontsource-variable/inter-tight/wght.css";
import interTight from "@fontsource-variable/inter-tight/files/inter-tight-latin-wght-normal.woff2?url";
import { NotFound } from "@/components/not-found";
import { BASE_PATH } from "@/lib/base-path";
import { prePaintScript } from "@/lib/pre-paint";
import "@/styles/style.css";
import "@/styles/still.css";

const DESCRIPTION =
  "Motion, Season 01: a syllabus of how the experiments on this site are built, set in the motion of Grids S03 by Obys.";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Motion — Season 01" },
      { name: "description", content: DESCRIPTION },
      { name: "theme-color", content: "#ffffff" },
    ],
    links: [
      { rel: "icon", href: `${BASE_PATH}/favicon.svg`, type: "image/svg+xml" },
      // The original preloads its face: the page waits for fonts before it sets any text.
      { rel: "preload", href: interTight, as: "font", type: "font/woff2", crossOrigin: "anonymous" as const },
    ],
  }),
  component: RootDocument,
  notFoundComponent: NotFound,
});

function RootDocument() {
  const { pathname } = useLocation();
  const home = (pathname.replace(BASE_PATH, "").replace(/(.)\/$/, "$1") || "/") === "/";
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Once, before the first paint. Not a head `scripts` entry: those run again on client navigation. */}
        <ScriptOnce>{prePaintScript(home)}</ScriptOnce>
        <HeadContent />
      </head>
      <body>
        <Outlet />
        <SiteBar
          name="Syllabus"
          source="apps/syllabus"
          original={{ name: "grids03.obys.agency", url: "https://grids03.obys.agency/" }}
          hideWhile="[data-loading], [data-film], .is-stub"
          // Above the intro's title, which runs along the bottom of the first screen.
          bottom="calc(126 * var(--s))"
        />
        <Scripts />
      </body>
    </html>
  );
}
