import { withBase } from "@/lib/base-path";
import type { Metadata } from "next";
import { Instrument_Sans, Instrument_Serif, Newsreader } from "next/font/google";
import localFont from "next/font/local";
import { ROLL } from "@/lib/pages";
import "./globals.css";

// The original sets the paper in four faces. Newsreader is the same; the three licensed faces are
// replaced with free ones of a similar cut: Pavilion (masthead), Atelier Fleur (headlines), Britti Sans (agate).
const text = Newsreader({ subsets: ["latin"], axes: ["opsz"], style: ["normal", "italic"], variable: "--ff-text" });
const hed = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--ff-hed" });
// Gloock is about a quarter wider than Pavilion; scaled down so the mastheads and folios keep the
// original's measure (and the folio stays on one line on a phone).
const mast = localFont({
  // Vendored from @fontsource/gloock (OFL, see fonts/gloock-OFL.txt): a workspace hoists node_modules.
  src: "./fonts/gloock-latin-400-normal.woff2",
  weight: "400",
  variable: "--ff-mast",
  declarations: [{ prop: "size-adjust", value: "81%" }],
});
const agate = Instrument_Sans({ subsets: ["latin"], axes: ["wdth"], style: ["normal", "italic"], variable: "--ff-agate" });

export const metadata: Metadata = {
  icons: { icon: { url: withBase("/favicon.svg"), type: "image/svg+xml" } },
  robots: { index: false, follow: false },
};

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

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en-GB"
      className={`${text.variable} ${hed.variable} ${mast.variable} ${agate.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: proofSettings }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
