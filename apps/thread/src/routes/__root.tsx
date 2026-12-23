import { SiteBar } from "@experiments/site-bar";
import {
  createRootRoute,
  HeadContent,
  Outlet,
  ScriptOnce,
  Scripts,
  useLocation,
} from "@tanstack/react-router";
import "@fontsource-variable/geist/wght.css";
import geist from "@fontsource-variable/geist/files/geist-latin-wght-normal.woff2?url";
import { NotFound } from "@/components/not-found";
import { BASE_PATH } from "@/lib/base-path";
import { prePaintScript } from "@/lib/pre-paint";
import "@/styles/style.css";
import "@/styles/still.css";

const DESCRIPTION =
  "One Thread: a single scroll through six worlds on one red thread, set in the motion of ysuriadesign.co.";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { title: "One Thread" },
      { name: "description", content: DESCRIPTION },
      { name: "theme-color", content: "#000000" },
    ],
    links: [
      { rel: "icon", href: `${BASE_PATH}/favicon.svg`, type: "image/svg+xml" },
      // The original preloads its face.
      { rel: "preload", href: geist, as: "font", type: "font/woff2", crossOrigin: "anonymous" as const },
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
          name="One Thread"
          source="apps/thread"
          original={{ name: "ysuriadesign.co", url: "https://ysuriadesign.co/" }}
          hideWhile=".gate, .modal-open"
        />
        <Scripts />
      </body>
    </html>
  );
}
