// The experiments' paths and the service bindings (wrangler.jsonc) that serve them.
const ZONES = { "/contour": "CONTOUR", "/fold": "FOLD", "/crumb": "CRUMB" } as const;

export type ZoneBinding = (typeof ZONES)[keyof typeof ZONES];

export function zoneFor(pathname: string): ZoneBinding | null {
  for (const [path, binding] of Object.entries(ZONES)) {
    if (pathname === path || pathname.startsWith(`${path}/`)) return binding;
  }
  return null;
}
