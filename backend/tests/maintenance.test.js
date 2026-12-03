import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { createApp } from "../src/app.js";
import { connectDatabase, disconnectDatabase } from "../src/config/database.js";
import { AdminSession } from "../src/models/AdminSession.model.js";
import { SiteSettings } from "../src/models/SiteSettings.model.js";
import { hashSessionToken } from "../src/utils/crypto.js";

let server;
let baseUrl;
let cookiePair;
let csrfToken;

test.before(async () => {
  await connectDatabase();
  const app = createApp();
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;

  const loginRes = await fetch(`${baseUrl}/api/admin/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: process.env.ADMIN_SEED_EMAIL,
      password: process.env.ADMIN_SEED_PASSWORD,
    }),
  });
  cookiePair = loginRes.headers.get("set-cookie").split(";")[0];
  const body = await loginRes.json();
  csrfToken = body.data.csrfToken;
});

test.after(async () => {
  // Always ensure website is left Online after tests
  await SiteSettings.findOneAndUpdate({}, { isSiteOnline: true }).catch(() => {});

  if (cookiePair && csrfToken) {
    await fetch(`${baseUrl}/api/admin/auth/logout`, {
      method: "POST",
      headers: { Cookie: cookiePair, "X-CSRF-Token": csrfToken },
    }).catch(() => {});
  }

  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await disconnectDatabase();
});

test("PATCH /api/admin/settings/site-status rejects unauthenticated requests", async () => {
  const res = await fetch(`${baseUrl}/api/admin/settings/site-status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ isSiteOnline: false }),
  });
  assert.equal(res.status, 401);
});

test("Emergency OFF/ON requires recent auth, persists in MongoDB, and enforces 503 with Retry-After on public APIs", async () => {
  // 1. Simulate stale lastAuthenticatedAt > 15m ago
  const rawToken = cookiePair.split("=")[1];
  const tokenHash = hashSessionToken(rawToken);
  const oldDate = new Date(Date.now() - 30 * 60 * 1000);
  await AdminSession.findOneAndUpdate(
    { tokenHash },
    { lastAuthenticatedAt: oldDate }
  );

  // Without currentPassword, stale session gets 403 RECENT_AUTH_REQUIRED
  const staleRes = await fetch(`${baseUrl}/api/admin/settings/site-status`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookiePair,
      "X-CSRF-Token": csrfToken,
    },
    body: JSON.stringify({ isSiteOnline: false }),
  });
  assert.equal(staleRes.status, 403);
  const staleBody = await staleRes.json();
  assert.equal(staleBody.error.code, "RECENT_AUTH_REQUIRED");

  // 2. With currentPassword, turns Website OFF and updates lastAuthenticatedAt
  const offRes = await fetch(`${baseUrl}/api/admin/settings/site-status`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookiePair,
      "X-CSRF-Token": csrfToken,
    },
    body: JSON.stringify({
      isSiteOnline: false,
      maintenanceMessage: "Scheduled maintenance test message.",
      currentPassword: process.env.ADMIN_SEED_PASSWORD,
    }),
  });
  assert.equal(offRes.status, 200);
  const offBody = await offRes.json();
  assert.equal(offBody.data.isSiteOnline, false);

  // 3. Public APIs return HTTP 503 + Retry-After header when OFF
  for (const path of ["/api/products", "/api/categories", "/api/search?q=ring"]) {
    const pubRes = await fetch(`${baseUrl}${path}`);
    assert.equal(pubRes.status, 503, `Expected 503 for ${path}`);
    assert.ok(pubRes.headers.get("retry-after"), `Expected Retry-After header for ${path}`);
  }

  // 4. Admin APIs & /api/site-settings remain accessible
  const adminDash = await fetch(`${baseUrl}/api/admin/dashboard`, {
    headers: { Cookie: cookiePair },
  });
  assert.equal(adminDash.status, 200);

  const siteSettingsRes = await fetch(`${baseUrl}/api/site-settings`);
  assert.equal(siteSettingsRes.status, 200);
  const siteSettingsBody = await siteSettingsRes.json();
  assert.equal(siteSettingsBody.data.isSiteOnline, false);

  // 5. Turn Website back ON (within recent-auth window refreshed above, no password needed)
  const onRes = await fetch(`${baseUrl}/api/admin/settings/site-status`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookiePair,
      "X-CSRF-Token": csrfToken,
    },
    body: JSON.stringify({ isSiteOnline: true }),
  });
  assert.equal(onRes.status, 200);
  const onBody = await onRes.json();
  assert.equal(onBody.data.isSiteOnline, true);

  // 6. Public APIs return 200 again
  const pubProductsAfter = await fetch(`${baseUrl}/api/products`);
  assert.equal(pubProductsAfter.status, 200);
  const pubCatsAfter = await fetch(`${baseUrl}/api/categories`);
  assert.equal(pubCatsAfter.status, 200);
});
