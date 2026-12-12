import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { SESSION_COOKIE, isValidSession, sessionCookieOptions, sessionToken } from "./app/unaids/session";

function loginRedirect(request: NextRequest): NextResponse {
  const login = new URL("/unaids/login", request.url);
  const from = `${request.nextUrl.pathname}${request.nextUrl.search}`;
  if (from !== "/unaids/login") login.searchParams.set("from", from);
  return NextResponse.redirect(login);
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (!pathname.startsWith("/unaids")) return NextResponse.next();

  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const signedIn = isValidSession(token);

  if (pathname === "/unaids/login" || pathname === "/unaids/auth/login" || pathname === "/unaids/auth/logout") {
    if (pathname === "/unaids/login" && request.method === "GET" && signedIn) {
      return NextResponse.redirect(new URL("/unaids/calendar", request.url));
    }
    return NextResponse.next();
  }

  if (!signedIn) return loginRedirect(request);

  const response = NextResponse.next();
  response.cookies.set(SESSION_COOKIE, sessionToken(), sessionCookieOptions());
  return response;
}

export const config = {
  matcher: ["/unaids/:path*"],
};
