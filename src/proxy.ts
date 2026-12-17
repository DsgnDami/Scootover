import { type NextRequest, NextResponse } from "next/server";
import { ACCESS_COOKIE, accessToken } from "@/lib/access";

/**
 * Team password for the hosted prototype. Set PROTOTYPE_PASSWORD in Vercel to turn it on;
 * without it (e.g. on a developer's machine) everything is open.
 */
export async function proxy(request: NextRequest) {
  const password = process.env.PROTOTYPE_PASSWORD;
  if (!password) return NextResponse.next();

  const { pathname, search } = request.nextUrl;
  if (pathname === "/access" || pathname === "/api/access") return NextResponse.next();
  // Candidates have no team password: their private portal link is their key.
  if (pathname.startsWith("/portal/") || pathname === "/api/portal") return NextResponse.next();

  const cookie = request.cookies.get(ACCESS_COOKIE)?.value;
  if (cookie && cookie === (await accessToken(password))) return NextResponse.next();

  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Enter the team password to use this prototype." }, { status: 401 });
  }
  const url = request.nextUrl.clone();
  url.pathname = "/access";
  url.search = `?next=${encodeURIComponent(pathname + search)}`;
  return NextResponse.redirect(url);
}

export const config = {
  // Everything except Next's own assets and files in /public.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|webp|gif|ico|pdf|woff2?)$).*)"],
};
