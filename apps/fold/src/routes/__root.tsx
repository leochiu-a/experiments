import { SiteBar } from "@experiments/site-bar";
import { createRootRoute, HeadContent, Outlet, ScriptOnce, Scripts } from "@tanstack/react-router";
import "@fontsource-variable/newsreader/opsz.css";
import "@fontsource-variable/newsreader/opsz-italic.css";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import "@fontsource-variable/instrument-sans/wdth.css";
import "@fontsource-variable/instrument-sans/wdth-italic.css";
import instrumentSans from "@fontsource-variable/instrument-sans/files/instrument-sans-latin-wdth-normal.woff2?url";
import newsreader from "@fontsource-variable/newsreader/files/newsreader-latin-opsz-normal.woff2?url";
import instrumentSerif from "@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2?url";
import gloock from "@/styles/fonts/gloock-latin-400-normal.woff2?url";
import { SpikedPage } from "@/components/pages/spiked";
import { PrinterMarks } from "@/components/shell/printer-marks";
import { ShellEffects } from "@/components/shell/shell-effects";
import { SlugAndProofer } from "@/components/shell/slug-and-proofer";
import { withBase } from "@/lib/base-path";
import { ROLL } from "@/lib/pages";
import "@/styles/globals.css";

// The proof settings a reader last chose, applied before the first paint (as on the original).
const proofSettings = `(function () {
  var root = document.documentElement;
  try {
    var saved = JSON.parse(localStorage.getItem('fold-proof') || '{}');
    var query = new URLSearchParams(location.search);
    ['edition', 'motion'].forEach(function (key) {
      var value = query.get(key) || saved[key];
      if (value && /^[a-z]+$/.test(value)) root.setAttribute('data-' + key, value);
    });
    if (saved.lattice) root.setAttribute('data-lattice', '');
    if (saved.pitch) root.style.setProperty('--dot-pitch', String(Number(saved.pitch) || 6));
    if (saved.turn) root.style.setProperty('--t-turn', (Number(saved.turn) || 1300) + 'ms');
    if (saved.turnStyle === 'line') root.setAttribute('data-turn-style', 'line');
    var review = query.has('review') ? query.get('review') !== 'off' : !!saved.review;
    if (query.has('review')) {
      saved.review = review;
      localStorage.setItem('fold-proof', JSON.stringify(saved));
    }
    if (review) root.setAttribute('data-review', '');
  } catch (error) {}
  try { history.scrollRestoration = 'manual'; } catch (error) {}
  try {
    var still = matchMedia('(prefers-reduced-motion: reduce)').matches || root.getAttribute('data-motion') === 'off';
    var again = /[?&](intro|at)\\b/.test(location.search);
    // The press opens the paper only on a page of the roll, not on the spiked page.
    var onRoll = ${JSON.stringify(ROLL.map((page) => withBase(page.path)))}.indexOf(location.pathname.replace(/\\/?$/, '/')) >= 0;
    if (onRoll && !still && (again || window.scrollY <= 4)) {
      root.setAttribute('data-press', '');
      root.setAttribute('data-hold', '');
      setTimeout(function () { root.removeAttribute('data-hold'); }, 9000);
      setTimeout(function () { root.setAttribute('data-bar', ''); }, 8000);
    }
  } catch (error) {}
})();`;

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "robots", content: "noindex, nofollow" },
    ],
    links: [
      { rel: "icon", href: withBase("/favicon.svg"), type: "image/svg+xml" },
      // The faces the first screen is set in, fetched with the page rather than once its CSS is parsed.
      ...[newsreader, instrumentSerif, instrumentSans, gloock].map((href) => ({
        rel: "preload",
        href,
        as: "font",
        type: "font/woff2",
        crossOrigin: "anonymous" as const,
      })),
    ],
  }),
  component: RootDocument,
  notFoundComponent: Spiked,
});

function RootDocument() {
  return (
    <html lang="en-GB" suppressHydrationWarning>
      <head>
        {/* Once, before the first paint. Not a head `scripts` entry: those run again on client navigation. */}
        <ScriptOnce>{proofSettings}</ScriptOnce>
        <HeadContent />
      </head>
      <body>
        <Outlet />
        <SiteBar
          name="The Fold"
          source="apps/fold"
          original={{ name: "thefold.news", url: "https://thefold.news" }}
          // Above the slug, and out of the way while the press runs or a full-page view is open.
          bottom="calc(var(--slug-height) + 12px)"
          hideWhile="[data-press], [data-run], [data-pressview], [data-stone], [data-endroll-folded], [data-contents-open]"
        />
        <Scripts />
      </body>
    </html>
  );
}

// Any path that is not in this edition, as on the original: that includes /the-last-copy/, where
// the colophon's "Throw it away" sends the last copy, so it is answered with a 404 like the rest.
function Spiked() {
  return (
    <>
      <title>This page was spiked. The Fold</title>
      <PrinterMarks />
      <main data-taxi="" id="stories">
        <SpikedPage />
      </main>
      <SlugAndProofer at={null} />
      <ShellEffects at={null} />
    </>
  );
}
