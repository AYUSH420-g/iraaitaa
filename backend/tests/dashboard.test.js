import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { createApp } from "../src/app.js";
import { connectDatabase, disconnectDatabase } from "../src/config/database.js";

let server;
let baseUrl;

test.before(async () => {
  await connectDatabase();
  const app = createApp();
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

test.after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await disconnectDatabase();
});

test("GET /api/admin/dashboard rejects unauthenticated requests", async () => {
  const res = await fetch(`${baseUrl}/api/admin/dashboard`);
  assert.equal(res.status, 401);
});

test("GET /api/admin/settings rejects unauthenticated requests", async () => {
  const res = await fetch(`${baseUrl}/api/admin/settings`);
  assert.equal(res.status, 401);
});

test("Authenticated admin can fetch dashboard counts and settings", async () => {
  const loginRes = await fetch(`${baseUrl}/api/admin/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: process.env.ADMIN_SEED_EMAIL,
      password: process.env.ADMIN_SEED_PASSWORD,
    }),
  });
  assert.equal(loginRes.status, 200);
  const cookiePair = loginRes.headers.get("set-cookie").split(";")[0];
  const { data: loginData } = await loginRes.json();

  const dashRes = await fetch(`${baseUrl}/api/admin/dashboard`, {
    headers: { Cookie: cookiePair },
  });
  assert.equal(dashRes.status, 200);
  const dashBody = await dashRes.json();
  assert.equal(dashBody.success, true);
  assert.equal(typeof dashBody.data.counts.totalProducts, "number");
  assert.equal(typeof dashBody.data.counts.activeProducts, "number");
  assert.equal(typeof dashBody.data.counts.totalCategories, "number");
  assert.equal(typeof dashBody.data.counts.totalSubcategories, "number");
  assert.equal(typeof dashBody.data.siteStatus.isSiteOnline, "boolean");

  const settingsRes = await fetch(`${baseUrl}/api/admin/settings`, {
    headers: { Cookie: cookiePair },
  });
  assert.equal(settingsRes.status, 200);
  const settingsBody = await settingsRes.json();
  assert.equal(settingsBody.success, true);
  assert.equal(typeof settingsBody.data.isSiteOnline, "boolean");

  await fetch(`${baseUrl}/api/admin/auth/logout`, {
    method: "POST",
    headers: { Cookie: cookiePair, "X-CSRF-Token": loginData.csrfToken },
  });
});
