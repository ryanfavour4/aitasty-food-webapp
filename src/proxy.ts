import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { SESSION_COOKIE_NAME } from "@/lib/auth/constants";
import { getSafeReturnUrl } from "@/lib/auth/redirect";

const PROTECTED_CUSTOMER_ROUTES = ["/checkout", "/orders", "/account"];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const sessionCookie = request.cookies.get(SESSION_COOKIE_NAME);
  const isAuthenticated = Boolean(sessionCookie?.value);

  // 1. Protect Admin routes
  if (pathname.startsWith("/admin")) {
    if (!isAuthenticated) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("returnUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  // 2. Protect Customer routes
  const isProtectedCustomerRoute = PROTECTED_CUSTOMER_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );

  if (isProtectedCustomerRoute) {
    if (!isAuthenticated) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("returnUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  // 3. Redirect authenticated users away from Auth routes
  if (pathname === "/login" || pathname === "/register") {
    if (isAuthenticated) {
      const returnUrl = request.nextUrl.searchParams.get("returnUrl");
      const safeTarget = getSafeReturnUrl(returnUrl, "/");
      return NextResponse.redirect(new URL(safeTarget, request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/checkout",
    "/orders/:path*",
    "/account/:path*",
    "/login",
    "/register",
  ],
};
