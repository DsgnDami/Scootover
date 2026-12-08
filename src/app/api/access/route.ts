import { NextResponse } from "next/server";
import { ACCESS_COOKIE, accessToken, safeNext } from "@/lib/access";

/** Checks the team password and, if right, lets this browser in for 30 days. */
export async function POST(request: Request) {
  const form = await request.formData();
  const password = String(form.get("password") ?? "");
  const next = safeNext(String(form.get("next") ?? "/"));
  const expected = process.env.PROTOTYPE_PASSWORD;

  if (!expected) return NextResponse.redirect(new URL(next, request.url), 303);

  const given = await accessToken(password);
  const wanted = await accessToken(expected);
  if (given !== wanted) {
    // Slow down guessing a little.
    await new Promise((r) => setTimeout(r, 800));
    return NextResponse.redirect(new URL(`/access?error=1&next=${encodeURIComponent(next)}`, request.url), 303);
  }

  const res = NextResponse.redirect(new URL(next, request.url), 303);
  res.cookies.set(ACCESS_COOKIE, wanted, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return res;
}
