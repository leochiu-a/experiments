import { SiteBar } from "@experiments/site-bar";
import {
  createRootRoute,
  HeadContent,
  Outlet,
  ScriptOnce,
  Scripts,
  useLocation,
} from "@tanstack/react-router";
import "@fontsource-variable/hanken-grotesk/wght.css";
import "@fontsource/dm-mono/500.css";
import "@fontsource-variable/cormorant/wght.css";
import grotesk from "@fontsource-variable/hanken-grotesk/files/hanken-grotesk-latin-wght-normal.woff2?url";
import mono from "@fontsource/dm-mono/files/dm-mono-latin-500-normal.woff2?url";
import cormorant from "@fontsource-variable/cormorant/files/cormorant-latin-wght-normal.woff2?url";
import { NotFound } from "@/components/not-found";
import { BASE_PATH } from "@/lib/base-path";
import { prePaintScript } from "@/lib/pre-paint";
import { NAME } from "@/lib/site";
import "@/styles/style.css";
import "@/styles/profile.css";
import "@/styles/connect.css";
import "@/styles/not-found.css";
import "@/styles/still.css";
import "@/styles/site-bar.css";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: `${NAME} — Experiments` },
      { name: "description", content: "The experiments on this site, on a slider, a gallery and a sphere." },
    ],
    links: [
      { rel: "icon", href: `${BASE_PATH}/favicon.svg`, type: "image/svg+xml" },
      // The original preloads its three faces: the page waits for them before it sets any text.
      ...[grotesk, mono, cormorant].map((href) => ({
        rel: "preload",
        href,
        as: "font",
        type: "font/woff2",
        crossOrigin: "anonymous" as const,
      })),
    ],
  }),
  component: RootDocument,
  notFoundComponent: NotFound,
});

// The class the original puts on <html> for each page; any other path is its 404.
const PAGES: Record<string, string> = { "/": "", "/profile": "profile", "/connect": "connect" };

function RootDocument() {
  const { pathname } = useLocation();
  const path = pathname.replace(BASE_PATH, "").replace(/(.)\/$/, "$1") || "/";
  const notFound = !(path in PAGES);
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Once, before the first paint. Not a head `scripts` entry: those run again on client navigation. */}
        <ScriptOnce>
          {prePaintScript(notFound ? "not-found" : PAGES[path], notFound, path === "/")}
        </ScriptOnce>
        <HeadContent />
      </head>
      <body>
        <Outlet />
        <SiteBar
          name="Orbit"
          source="apps/orbit"
          original={{ name: "herasymenkox.com", url: "https://herasymenkox.com/" }}
          hideWhile='[data-loading], [data-case], [data-view="gallery"]'
          bottom="var(--site-bar-bottom)"
        />
        <Scripts />
      </body>
    </html>
  );
}
