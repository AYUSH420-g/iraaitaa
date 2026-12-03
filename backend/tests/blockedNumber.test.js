import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { createApp } from "../src/app.js";
import { connectDatabase, disconnectDatabase } from "../src/config/database.js";
import { BlockedNumber } from "../src/models/BlockedNumber.model.js";

let server;
let baseUrl;
let cookiePair;
let csrfToken;
const cleanupIds = [];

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
  csrfToken = (await loginRes.json()).data.csrfToken;
});

test.after(async () => {
  for (const id of cleanupIds) {
    await BlockedNumber.deleteOne({ _id: id }).catch(() => {});
  }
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

test("Blocked numbers CRUD and public check-phone-block enforcement", async () => {
  const testPhone = "+91 99999 88888";

  // 1. Add blocked number
  const addRes = await fetch(`${baseUrl}/api/admin/blocked-numbers`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookiePair,
      "X-CSRF-Token": csrfToken,
    },
    body: JSON.stringify({ phone: testPhone, reason: "Test block" }),
  });
  assert.equal(addRes.status, 201);
  const created = (await addRes.json()).data;
  cleanupIds.push(created.id);

  // 2. Public check blocks matching number (with or without country code)
  const checkBlocked = await fetch(`${baseUrl}/api/check-phone-block`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ phone: "9999988888" }),
  });
  assert.equal(checkBlocked.status, 200);
  assert.equal((await checkBlocked.json()).data.blocked, true);

  // 3. Public check allows unblocked number
  const checkAllowed = await fetch(`${baseUrl}/api/check-phone-block`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ phone: "9876543210" }),
  });
  assert.equal(checkAllowed.status, 200);
  assert.equal((await checkAllowed.json()).data.blocked, false);

  // 4. Delete blocked number
  const delRes = await fetch(
    `${baseUrl}/api/admin/blocked-numbers/${created.id}`,
    {
      method: "DELETE",
      headers: { Cookie: cookiePair, "X-CSRF-Token": csrfToken },
    }
  );
  assert.equal(delRes.status, 200);
});
