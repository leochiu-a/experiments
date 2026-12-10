// Server-safe half of the motion store: the keys and the inline <head> script. Kept out of
// motion-store.ts because that module is "use client", and a server layout cannot call its exports.
export const STATE_EVENT = "contour:state";
export const REDUCED = "(prefers-reduced-motion: reduce)";
export const STORAGE_KEY = "contour-state";

/**
 * Inline in <head> (root layout: <script dangerouslySetInnerHTML={{ __html: PRE_PAINT_SCRIPT }} />,
 * and <html suppressHydrationWarning>). It applies saved state before the first paint so nothing
 * flashes, and decides whether the intro runs. `introPaths` lists the routes that have an intro:
 * a 404 or any route without the component that clears the intro attributes must not get them,
 * or its screen stays covered.
 */
export const prePaintScript = (introPaths: string[]) => `(function () {
  var root = document.documentElement;
  try {
    var saved = JSON.parse(localStorage.getItem(${JSON.stringify(STORAGE_KEY)}) || '{}');
    var query = new URLSearchParams(location.search);
    var motion = query.get('motion') || saved.motion;
    if (motion === 'off') root.setAttribute('data-motion', 'off');
  } catch (error) {}
  try { history.scrollRestoration = 'manual'; } catch (error) {}
  var still = matchMedia(${JSON.stringify(REDUCED)}).matches || root.getAttribute('data-motion') === 'off';
  var path = location.pathname.replace(/\\/?$/, '/');
  // A deep link (#section) opens mid-page: no intro. scrollY is still 0 here, before the jump to the hash.
  if (!still && ${JSON.stringify(introPaths)}.indexOf(path) >= 0 && !location.hash && window.scrollY <= 4) {
    root.setAttribute('data-intro', '');
    // Safety net: never leave the cover up if the intro code fails to load.
    setTimeout(function () { root.removeAttribute('data-intro'); }, 9000);
  }
})();`;
