import { SiteBar } from "@experiments/site-bar";
import { createRootRoute, HeadContent, Outlet, Scripts } from "@tanstack/react-router";
import "@fontsource-variable/bodoni-moda/opsz.css";
import "@fontsource-variable/dm-sans/index.css";
import { BASE_PATH } from "@/lib/base-path";
import { FRAME_URLS } from "@/lib/sequence";
import "@/styles/crumb.css";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Maison Crumb — Slow dough, baked at dawn" },
      { name: "description", content: "A croissant from egg to plate, told as one scroll." },
    ],
    links: [
      { rel: "icon", href: `${BASE_PATH}/favicon.svg` },
      // The first frame is the hero; everything else streams in behind it.
      { rel: "preload", as: "image", href: FRAME_URLS[0] },
    ],
  }),
  component: RootDocument,
});

function RootDocument() {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        <Outlet />
        <SiteBar
          name="Maison Crumb"
          source="apps/crumb"
          original={{
            name: "Viktor Oddy's Maison Crumb",
            url: "https://x.com/viktoroddy/status/2130488528811548980",
          }}
        />
        <Scripts />
      </body>
    </html>
  );
}
