import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { generateSync } from "otplib";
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

test("Google Authenticator (TOTP 2FA) setup, enforcement on login, and disable lifecycle", async () => {
  const email = process.env.ADMIN_SEED_EMAIL;
  const password = process.env.ADMIN_SEED_PASSWORD;

  // 1. Initial login before 2FA is enabled
  const login1 = await fetch(`${baseUrl}/api/admin/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  assert.equal(login1.status, 200);
  const cookie1 = login1.headers.get("set-cookie").split(";")[0];
  const csrf1 = (await login1.json()).data.csrfToken;

  // 2. Setup 2FA
  const setupRes = await fetch(`${baseUrl}/api/admin/auth/2fa/setup`, {
    method: "POST",
    headers: { Cookie: cookie1, "X-CSRF-Token": csrf1 },
  });
  assert.equal(setupRes.status, 200);
  const { manualSecret, qrCodeDataUrl } = (await setupRes.json()).data;
  assert.ok(manualSecret && qrCodeDataUrl.startsWith("data:image/png;base64,"));

  // 3. Wrong code rejected
  const badEnable = await fetch(`${baseUrl}/api/admin/auth/2fa/enable`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookie1,
      "X-CSRF-Token": csrf1,
    },
    body: JSON.stringify({ code: "000000" }),
  });
  assert.equal(badEnable.status, 401);

  // 4. Valid code enables 2FA
  const validCode1 = generateSync({ secret: manualSecret });
  const okEnable = await fetch(`${baseUrl}/api/admin/auth/2fa/enable`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookie1,
      "X-CSRF-Token": csrf1,
    },
    body: JSON.stringify({ code: validCode1 }),
  });
  assert.equal(okEnable.status, 200);

  // 5. Login without totpCode is blocked with 403 TOTP_REQUIRED
  const missingTotp = await fetch(`${baseUrl}/api/admin/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  assert.equal(missingTotp.status, 403);
  assert.equal((await missingTotp.json()).error.code, "TOTP_REQUIRED");

  // 6. Login with wrong totpCode is rejected with 401
  const wrongTotp = await fetch(`${baseUrl}/api/admin/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, totpCode: "000000" }),
  });
  assert.equal(wrongTotp.status, 401);

  // 7. Login with valid totpCode succeeds
  const validCode2 = generateSync({ secret: manualSecret });
  const okTotpLogin = await fetch(`${baseUrl}/api/admin/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, totpCode: validCode2 }),
  });
  assert.equal(okTotpLogin.status, 200);
  const cookie2 = okTotpLogin.headers.get("set-cookie").split(";")[0];
  const csrf2 = (await okTotpLogin.json()).data.csrfToken;

  // 8. Disable 2FA so remaining test suites can log in cleanly
  const validCode3 = generateSync({ secret: manualSecret });
  const disableRes = await fetch(`${baseUrl}/api/admin/auth/2fa/disable`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookie2,
      "X-CSRF-Token": csrf2,
    },
    body: JSON.stringify({ currentPassword: password, code: validCode3 }),
  });
  assert.equal(disableRes.status, 200);
});
