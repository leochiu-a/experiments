import { SiteBar } from "@experiments/site-bar";
import {
  createRootRoute,
  HeadContent,
  Outlet,
  ScriptOnce,
  Scripts,
  useLocation,
} from "@tanstack/react-router";
import "@fontsource-variable/google-sans-flex";
import "@fontsource/fragment-mono";
import "@fontsource/instrument-serif";
import "@fontsource/instrument-serif/400-italic.css";
import "@fontsource/pinyon-script";
import { NotFound } from "@/components/not-found";
import { BASE_PATH } from "@/lib/base-path";
import { prePaintScript } from "@/lib/pre-paint";
import "@/styles/style.css";
import "@/styles/still.css";

const DESCRIPTION =
  "Spare: a scrolled story about the hour nobody booked, from a full day to an idle town. A study of the motion of Why Zero.";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { title: "Spare" },
      { name: "description", content: DESCRIPTION },
      { name: "theme-color", content: "#ffffff" },
    ],
    links: [{ rel: "icon", href: `${BASE_PATH}/favicon.svg`, type: "image/svg+xml" }],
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
          name="Spare"
          source="apps/spare"
          original={{ name: "why.zero.university", url: "https://why.zero.university/" }}
          bottom="var(--bar-bottom)"
          hideWhile={'[data-motion="on"].story:not(.gate, [data-menu])'}
        />
        <Scripts />
      </body>
    </html>
  );
}
