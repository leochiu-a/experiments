import { NextResponse, type NextRequest } from "next/server";

// Next.js Multi-Zones: each experiment is its own Next app, deployed on its own, with `basePath`
// set to its path, so its pages and /_next assets all live under that path. This passes those
// paths to the experiment's origin unchanged. (Config `rewrites` drop a trailing slash, which
// loops against a zone with `trailingSlash: true`.) Origins are read when the server starts; the
// defaults are the apps' `next dev` / `next start` ports.
const ZONES: Record<string, string> = {
  contour: process.env.CONTOUR_URL ?? "http://localhost:3201",
  fold: process.env.FOLD_URL ?? "http://localhost:3202",
};

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const origin = ZONES[pathname.split("/")[1]];
  if (!origin) return NextResponse.next();
  return NextResponse.rewrite(new URL(pathname + search, origin));
}

// Keep in step with ZONES: matchers must be literals.
export const config = {
  matcher: ["/contour", "/contour/:path*", "/fold", "/fold/:path*"],
};
