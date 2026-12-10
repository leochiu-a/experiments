// The path this app is served under (next.config.ts `basePath`), for URLs Next does not prefix
// itself: raw <a href>, fetch, and the pre-paint script's path check.
export const BASE_PATH = process.env.BASE_PATH ?? "";
