// The path this paper is served under (next.config.ts `basePath`). Routes inside the app stay
// base-less ("/web/"); these convert at the edges where the browser sees URLs, which Next only
// prefixes itself for <Link> and the router: raw <a href>, fetch, history and location.pathname.
export const BASE_PATH = process.env.BASE_PATH ?? "";

/** A route ("/web/", "/?intro", "/#puzzles") as a URL path on the site. */
export const withBase = (route: string) => `${BASE_PATH}${route}`;

/** The route of a URL path on the site ("/fold/web/" → "/web/"). */
export function routeOf(pathname: string) {
  if (!BASE_PATH || !pathname.startsWith(BASE_PATH)) return pathname;
  return pathname.slice(BASE_PATH.length) || "/";
}
