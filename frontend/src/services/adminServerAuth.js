import { cookies } from "next/headers";

const BACKEND_URL = (
  process.env.BACKEND_URL ||
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  "http://localhost:5001"
).replace(/\/+$/, "");

const SESSION_COOKIE_NAME =
  process.env.SESSION_COOKIE_NAME || "iraaitaa_admin_sid";

/**
 * Fetches an authenticated admin endpoint from Express on the server using the incoming request cookie.
 */
export async function fetchAdminBackendServer(path) {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(SESSION_COOKIE_NAME);

  if (!sessionCookie?.value) {
    return null;
  }

  try {
    const response = await fetch(`${BACKEND_URL}${path}`, {
      method: "GET",
      headers: {
        Accept: "application/json",
        Cookie: `${SESSION_COOKIE_NAME}=${sessionCookie.value}`,
      },
      cache: "no-store",
    });

    if (!response.ok) {
      return null;
    }

    const payload = await response.json();
    return payload?.data || null;
  } catch {
    return null;
  }
}

/**
 * Verifies the current admin session on the server.
 */
export async function getServerAdminSession() {
  return fetchAdminBackendServer("/api/admin/auth/me");
}
