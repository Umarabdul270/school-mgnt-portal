import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Next.js 16 renamed Middleware to "Proxy". Functionality is identical.
// This performs an OPTIMISTIC redirect only — real authentication and
// authorization are enforced server-side in the DAL (lib/dal.ts).

const SESSION_COOKIE = "smp_session";

// Public website routes (Module A) + login + API webhooks.
// Everything else (i.e. /dashboard/*) optimistically requires a session.
const PUBLIC_ROUTES = [
  "/login",
  "/about",
  "/management",
  "/academics",
  "/admissions",
  "/apply",
  "/careers",
  "/news",
  "/gallery",
  "/contact",
  "/api",
];

function isPublic(pathname: string): boolean {
  if (pathname === "/") return true;
  return PUBLIC_ROUTES.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasSession = Boolean(request.cookies.get(SESSION_COOKIE)?.value);

  if (isPublic(pathname)) {
    // Signed-in users don't need the login screen.
    if (hasSession && pathname === "/login") {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
    return NextResponse.next();
  }

  if (!hasSession) {
    const loginUrl = new URL("/login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
