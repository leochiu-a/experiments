// The path this app is served under: Vite's `base` (vite.config.ts) without its trailing slash.
export const BASE_PATH = import.meta.env.BASE_URL.replace(/\/$/, "");
export const href = (path: string) => `${BASE_PATH}${path}`;
