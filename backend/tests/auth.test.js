import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { createApp } from "../src/app.js";
import { connectDatabase, disconnectDatabase } from "../src/config/database.js";
import { env } from "../src/config/env.js";

let server;
let baseUrl;

test.before(async () => {
  await connectDatabase();
  const app = createApp();
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const addr = server.address();
  baseUrl = `http://127.0.0.1:${addr.port}`;
});

test.after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await disconnectDatabase();
});

test("GET /api/health returns connected database status", async () => {
  const res = await fetch(`${baseUrl}/api/health`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.success, true);
  assert.equal(body.data.status, "ok");
  assert.equal(body.data.database, "connected");
});

test("GET /api/admin/auth/me rejects unauthenticated requests", async () => {
  const res = await fetch(`${baseUrl}/api/admin/auth/me`);
  assert.equal(res.status, 401);
  const body = await res.json();
  assert.equal(body.success, false);
  assert.equal(body.error.code, "UNAUTHORIZED");
});

test("POST /api/admin/auth/login validates input with Zod", async () => {
  const res = await fetch(`${baseUrl}/api/admin/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "not-an-email", password: "" }),
  });
  assert.equal(res.status, 400);
  const body = await res.json();
  assert.equal(body.error.code, "VALIDATION_ERROR");
});

test("POST /api/admin/auth/login rejects wrong password and logs failure", async () => {
  const email = process.env.ADMIN_SEED_EMAIL;
  const res = await fetch(`${baseUrl}/api/admin/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password: "WrongPassword123!" }),
  });
  assert.equal(res.status, 401);
  const body = await res.json();
  assert.equal(body.error.code, "UNAUTHORIZED");
});

test("Full admin auth lifecycle: login -> me -> CSRF guard -> logout -> revoked", async () => {
  const email = process.env.ADMIN_SEED_EMAIL;
  const password = process.env.ADMIN_SEED_PASSWORD;
  assert.ok(email && password, "Seed admin env vars must be configured for tests");

  // 1. Login
  const loginRes = await fetch(`${baseUrl}/api/admin/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  assert.equal(loginRes.status, 200);

  const setCookieHeader = loginRes.headers.get("set-cookie");
  assert.ok(setCookieHeader, "Expected Set-Cookie header");
  assert.match(setCookieHeader, new RegExp(`${env.session.cookieName}=`));
  assert.match(setCookieHeader, /HttpOnly/i);
  assert.match(setCookieHeader, /SameSite=Lax/i);

  const cookiePair = setCookieHeader.split(";")[0];
  const loginBody = await loginRes.json();
  assert.equal(loginBody.success, true);
  assert.equal(loginBody.data.admin.email, email.toLowerCase());
  assert.equal(loginBody.data.admin.passwordHash, undefined);
  assert.ok(loginBody.data.csrfToken);

  const csrfToken = loginBody.data.csrfToken;

  // 2. Authenticated /me check
  const meRes = await fetch(`${baseUrl}/api/admin/auth/me`, {
    headers: { Cookie: cookiePair },
  });
  assert.equal(meRes.status, 200);
  const meBody = await meRes.json();
  assert.equal(meBody.data.admin.email, email.toLowerCase());
  assert.equal(meBody.data.csrfToken, csrfToken);

  // 3. Logout without CSRF token must fail with 403
  const badLogoutRes = await fetch(`${baseUrl}/api/admin/auth/logout`, {
    method: "POST",
    headers: { Cookie: cookiePair },
  });
  assert.equal(badLogoutRes.status, 403);

  // 4. Logout with valid CSRF token succeeds
  const logoutRes = await fetch(`${baseUrl}/api/admin/auth/logout`, {
    method: "POST",
    headers: {
      Cookie: cookiePair,
      "X-CSRF-Token": csrfToken,
    },
  });
  assert.equal(logoutRes.status, 200);

  // 5. Revoked session cookie can no longer access /me
  const postLogoutMe = await fetch(`${baseUrl}/api/admin/auth/me`, {
    headers: { Cookie: cookiePair },
  });
  assert.equal(postLogoutMe.status, 401);
});
