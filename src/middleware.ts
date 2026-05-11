import { NextRequest, NextResponse } from "next/server";
import { COOKIE_NAME, hashPassword } from "@/lib/auth";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Login page is always reachable — no redirect loop
  if (pathname === "/admin/login") {
    return NextResponse.next();
  }

  const sessionCookie = request.cookies.get(COOKIE_NAME);
  const adminPassword = process.env.ADMIN_PASSWORD;
  const loginUrl = new URL("/admin/login", request.url);

  if (!sessionCookie?.value || !adminPassword) {
    return NextResponse.redirect(loginUrl);
  }

  const expectedToken = await hashPassword(adminPassword);
  if (sessionCookie.value !== expectedToken) {
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
