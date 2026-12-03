import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import {
  getSiteAccessPassword,
  resolveSiteLock,
  SITE_LOCK_COOKIE,
  verifyAccessToken,
} from "@/lib/site-lock";

const NOINDEX = "noindex, nofollow";

/**
 * Paths that must stay reachable while the pre-launch firewall is on:
 * the lock screen itself, the machine API (sync + forms), crawler rules and
 * static assets. Everything else requires the signed access cookie.
 */
function isReachableWhileLocked(pathname: string): boolean {
  if (pathname === "/lock" || pathname.startsWith("/lock/")) return true;
  if (pathname.startsWith("/api/")) return true;
  if (pathname === "/robots.txt") return true;
  if (pathname === "/icon.svg" || pathname === "/favicon.ico") return true;
  if (pathname.startsWith("/opengraph-image")) return true;
  // Any static asset with an extension (images, fonts, manifests, JSON data).
  if (/\.[a-zA-Z0-9]+$/.test(pathname)) return true;
  return false;
}

export async function proxy(request: NextRequest): Promise<NextResponse> {
  const { pathname, search } = request.nextUrl;
  const locked = await resolveSiteLock();

  if (!locked) {
    return NextResponse.next();
  }

  const hasAccess = await verifyAccessToken(
    request.cookies.get(SITE_LOCK_COOKIE)?.value,
    getSiteAccessPassword(),
  );

  if (hasAccess || isReachableWhileLocked(pathname)) {
    const response = NextResponse.next();
    response.headers.set("X-Robots-Tag", NOINDEX);
    return response;
  }

  const url = request.nextUrl.clone();
  url.pathname = "/lock";
  url.search = "";
  if (pathname !== "/") {
    url.searchParams.set("next", `${pathname}${search}`);
  }

  const response = NextResponse.redirect(url);
  response.headers.set("X-Robots-Tag", NOINDEX);
  response.headers.set("Cache-Control", "no-store");
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image).*)"],
};
