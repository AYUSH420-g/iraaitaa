let inMemoryCsrfToken = "";

export function setCsrfToken(token) {
  inMemoryCsrfToken = token || "";
}

async function ensureCsrfToken() {
  if (inMemoryCsrfToken) return inMemoryCsrfToken;
  const meRes = await fetch("/api/admin/auth/me", {
    method: "GET",
    credentials: "include",
    cache: "no-store",
  });
  if (!meRes.ok) {
    throw new Error("Admin session expired. Please log in again.");
  }
  const meBody = await meRes.json();
  inMemoryCsrfToken = meBody?.data?.csrfToken || "";
  return inMemoryCsrfToken;
}

export async function adminRequest(path, options = {}) {
  const method = (options.method || "GET").toUpperCase();
  const headers = { ...(options.headers || {}) };

  const isMutating = !["GET", "HEAD", "OPTIONS"].includes(method);
  if (isMutating && path !== "/api/admin/auth/login") {
    const token = await ensureCsrfToken();
    headers["X-CSRF-Token"] = token;
  }

  if (options.body && !(options.body instanceof FormData) && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(path, {
    ...options,
    method,
    headers,
    credentials: "include",
    cache: "no-store",
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      payload?.error?.message || `Request failed with status ${response.status}`;
    const error = new Error(message);
    error.status = response.status;
    error.code = payload?.error?.code;
    error.details = payload?.error?.details;
    throw error;
  }

  return payload;
}

export async function adminLogin(email, password, totpCode = "") {
  const payload = await adminRequest("/api/admin/auth/login", {
    method: "POST",
    body: JSON.stringify({
      email,
      password,
      ...(totpCode ? { totpCode } : {}),
    }),
  });
  setCsrfToken(payload?.data?.csrfToken || "");
  return payload.data;
}

export async function adminLogout() {
  try {
    await adminRequest("/api/admin/auth/logout", { method: "POST" });
  } finally {
    setCsrfToken("");
  }
}
