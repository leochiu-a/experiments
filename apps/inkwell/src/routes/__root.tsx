import { SiteBar } from "@experiments/site-bar";
import {
  createRootRoute,
  HeadContent,
  Outlet,
  ScriptOnce,
  Scripts,
  useLocation,
} from "@tanstack/react-router";
import "@fontsource-variable/rubik/wght.css";
import { NotFound } from "@/components/not-found";
import { BASE_PATH } from "@/lib/base-path";
import { prePaintScript } from "@/lib/pre-paint";
import "@/styles/style.css";
import "@/styles/still.css";

const DESCRIPTION =
  "Inkwell: an unfinished drawing walks through a comic of ink and wind to find its colour. A study of the motion of santionispirits.com.";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { title: "Inkwell" },
      { name: "description", content: DESCRIPTION },
      { name: "theme-color", content: "#1d1d1d" },
    ],
    links: [
      { rel: "icon", href: `${BASE_PATH}/favicon.svg`, type: "image/svg+xml" },
      {
        rel: "preload",
        href: `${BASE_PATH}/fonts/colourless.otf`,
        as: "font",
        type: "font/otf",
        crossOrigin: "anonymous" as const,
      },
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
          name="Inkwell"
          source="apps/inkwell"
          original={{ name: "santionispirits.com", url: "https://santionispirits.com/" }}
          hideWhile=".gate"
        />
        <Scripts />
      </body>
    </html>
  );
}
