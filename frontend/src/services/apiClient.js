function getServerBackendUrl() {
  return (
    process.env.BACKEND_URL ||
    process.env.NEXT_PUBLIC_API_BASE_URL ||
    "http://localhost:5001"
  ).replace(/\/+$/, "");
}

/**
 * Resolves relative `/api/...` on the browser (via Next.js proxy) and full Express URL on SSR.
 */
export function buildApiUrl(path, params) {
  const isServer = typeof window === "undefined";
  const base = isServer ? getServerBackendUrl() : "";
  const url = new URL(`${base}${path}`, isServer ? undefined : window.location.origin);

  if (params && typeof params === "object") {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        url.searchParams.set(key, String(value));
      }
    });
  }

  return isServer ? url.toString() : `${url.pathname}${url.search}`;
}

/**
 * Standard Fetch wrapper calling the live Express + MySQL backend.
 */
export async function apiRequest(path, { signal, params, cache = "no-store" } = {}) {
  const targetUrl = buildApiUrl(path, params);

  const response = await fetch(targetUrl, {
    method: "GET",
    headers: { Accept: "application/json" },
    signal,
    cache,
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const err = new Error(
      payload?.error?.message || `API request failed with status ${response.status}`
    );
    err.status = response.status;
    err.code = payload?.error?.code;
    throw err;
  }

  return payload;
}
