// The path this app is served under: Vite's `base` (vite.config.ts) without its trailing slash.
// Raw <a href>, fetch and history paths need it; router <Link>s get it from the router.
export const BASE_PATH = import.meta.env.BASE_URL.replace(/\/$/, "");

/** A route ("/web/", "/?intro", "/#puzzles") as a URL path on the site. */
export const withBase = (route: string) => `${BASE_PATH}${route}`;

/** The route of a URL path on the site ("/fold/web/" → "/web/"). */
export function routeOf(pathname: string) {
  if (!BASE_PATH || !pathname.startsWith(BASE_PATH)) return pathname;
  return pathname.slice(BASE_PATH.length) || "/";
}
