// Server-safe half of the motion store: the shared keys and the inline <head> script. It has no
// "use client" directive, so the root layout (a server component) can call prePaintScript() and
// server code can import the keys. motion-store.ts ("use client") imports from here.
// Rename PREFIX per project; every key derives from it.
export const PREFIX = "site";
export const STATE_EVENT = `${PREFIX}:state`;
export const STORAGE_KEY = `${PREFIX}-state`;
export const REDUCED = "(prefers-reduced-motion: reduce)";

/**
 * Inline in <head> of the root layout:
 *   <html suppressHydrationWarning><head>
 *     <script dangerouslySetInnerHTML={{ __html: prePaintScript(["/"]) }} />
 * Applies saved state before the first paint so nothing flashes, and decides whether the intro
 * runs. `introPaths` lists the routes whose page mounts the component that clears `data-intro`:
 * a 404 or any other route must not get it, or its screen stays covered. A deep link (#section)
 * opens mid-page, so it gets no intro either (scrollY is still 0 here, before the hash jump).
 * Add more root attributes here when CSS must know them from the first paint (e.g. a scene gap's
 * height keyed on data-motion; see references/scroll-and-time.md, "Gaps that the scene fills").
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
  if (!still && ${JSON.stringify(introPaths)}.indexOf(path) >= 0 && !location.hash && window.scrollY <= 4) {
    root.setAttribute('data-intro', '');
    // Safety net: never leave the cover up if the intro code fails to load.
    setTimeout(function () { root.removeAttribute('data-intro'); }, 9000);
  }
})();`;
