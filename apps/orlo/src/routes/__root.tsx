import { SiteBar } from "@experiments/site-bar";
import { createRootRoute, HeadContent, Outlet, ScriptOnce, Scripts } from "@tanstack/react-router";
import "@fontsource-variable/hanken-grotesk/wght.css";
import "@fontsource-variable/literata/wght.css";
import "@fontsource/dm-mono/400.css";
import { href } from "@/lib/base-path";
import { prePaintScript } from "@/lib/pre-paint";
import "@/styles/base.css";
import "@/styles/chrome.css";
import "@/styles/story.css";
import "@/styles/page.css";
import "@/styles/still.css";

const DESCRIPTION =
  "Orlo: a clay plant saucer with a launch far above its station. It does not exist and is not for sale. A study of the motion of Oryzo AI.";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { title: "Orlo — the dry sill starts here" },
      { name: "description", content: DESCRIPTION },
      { name: "theme-color", content: "#1b1511" },
    ],
    links: [{ rel: "icon", href: href("/favicon.svg"), type: "image/svg+xml" }],
  }),
  component: RootDocument,
  notFoundComponent: () => (
    <main className="lost">
      <h1 className="h2">Nothing stands here.</h1>
      <a className="btn" href={href("/")}>
        Back to the saucer
      </a>
    </main>
  ),
});

function RootDocument() {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <ScriptOnce>{prePaintScript}</ScriptOnce>
        <HeadContent />
      </head>
      <body>
        <Outlet />
        <SiteBar
          name="Orlo"
          source="apps/orlo"
          original={{ name: "oryzo.ai", url: "https://oryzo.ai" }}
          hideWhile="[data-loading], [data-over]"
          bottom="64px"
        />
        <Scripts />
      </body>
    </html>
  );
}
