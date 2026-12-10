import { NextResponse } from "next/server";
import { siteConfig } from "@/config/site";

const BACKEND_URL = (
  process.env.BACKEND_URL ||
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  "http://localhost:5001"
).replace(/\/+$/, "");

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildMaintenanceHtml(message) {
  const safeBrand = escapeHtml(siteConfig.brand.name);
  const safeMessage = escapeHtml(
    message ||
      "Our storefront is currently undergoing scheduled maintenance. Please check back shortly."
  );

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="robots" content="noindex, nofollow" />
  <title>Scheduled Maintenance | ${safeBrand}</title>
  <style>
    body {
      margin: 0;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background-color: #FAF9F6;
      color: #1C1C1C;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      padding: 1.5rem;
    }
    .card {
      max-width: 34rem;
      width: 100%;
      background: #FFFFFF;
      border: 1px solid #E5DFD5;
      padding: 3rem 2rem;
      text-align: center;
    }
    .eyebrow {
      font-size: 0.75rem;
      letter-spacing: 0.22em;
      text-transform: uppercase;
      color: #84652C;
      margin: 0 0 0.75rem;
      font-weight: 600;
    }
    h1 {
      font-family: Georgia, "Times New Roman", serif;
      font-weight: 400;
      font-size: 2rem;
      margin: 0 0 1rem;
    }
    p.msg {
      color: #666666;
      line-height: 1.65;
      font-size: 0.95rem;
      margin: 0;
    }
  </style>
</head>
<body>
  <main class="card">
    <p class="eyebrow">${safeBrand} · Atelier Update</p>
    <h1>We Will Return Shortly</h1>
    <p class="msg">${safeMessage}</p>
  </main>
</body>
</html>`;
}

const ADMIN_COOKIE_NAME =
  process.env.SESSION_COOKIE_NAME || "iraaitaa_admin_sid";

export async function proxy(request) {
  const { pathname } = request.nextUrl;

  if (pathname === "/robots.txt") {
    return NextResponse.next();
  }

  // Always keep admin routes accessible during maintenance mode,
  // and immediately redirect unauthenticated /admin/* requests without a session cookie.
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    if (
      pathname !== "/admin/login" &&
      !request.cookies.get(ADMIN_COOKIE_NAME)?.value
    ) {
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }
    return NextResponse.next();
  }

  try {
    const res = await fetch(`${BACKEND_URL}/api/site-settings`, {
      method: "GET",
      cache: "no-store",
      signal: AbortSignal.timeout(2500),
    });

    if (res.ok) {
      const payload = await res.json();
      const isSiteOnline = payload?.data?.isSiteOnline;

      if (isSiteOnline === false) {
        const html = buildMaintenanceHtml(payload?.data?.maintenanceMessage);
        return new NextResponse(html, {
          status: 503,
          headers: {
            "Content-Type": "text/html; charset=utf-8",
            "Retry-After": "300",
            "Cache-Control": "no-store, no-cache, must-revalidate",
          },
        });
      }
    }
  } catch {
    // Allow normal serving if backend status endpoint is temporarily unreachable
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|images/|icons/|fonts/|uploads/|api/).*)",
  ],
};
