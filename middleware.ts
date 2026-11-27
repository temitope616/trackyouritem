import { NextResponse, type NextRequest } from "next/server";

const DEFAULT_ADMIN_PATH = "control-panel";

/** The private dashboard address, e.g. ADMIN_PATH=staff-portal-7k2 serves the dashboard at /staff-portal-7k2. */
function adminPath() {
  const configured = (process.env.ADMIN_PATH || "").trim().replace(/^\/+|\/+$/g, "");
  return /^[A-Za-z0-9-]{4,64}$/.test(configured) && configured.toLowerCase() !== "admin"
    ? configured
    : DEFAULT_ADMIN_PATH;
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // The dashboard's real route is never served directly, so it isn't discoverable at /admin.
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    return NextResponse.rewrite(new URL("/__not-found", request.url));
  }

  if (pathname === `/${adminPath()}`) {
    const response = NextResponse.rewrite(new URL("/admin", request.url));
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
    return response;
  }

  return NextResponse.next();
}

export const config = {
  runtime: "nodejs",
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
