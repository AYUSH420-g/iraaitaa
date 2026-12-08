import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { createApp } from "../src/app.js";
import { connectDatabase, disconnectDatabase } from "../src/config/database.js";
import { Admin } from "../src/models/Admin.model.js";
import { AdminSession } from "../src/models/AdminSession.model.js";
import {
  DEFAULT_HERO_IMAGES,
  SiteSettings,
} from "../src/models/SiteSettings.model.js";
import { hashPassword } from "../src/utils/password.js";
import { safeRemoveLocalUpload } from "../src/services/upload.service.js";

let server;
let baseUrl;
let cookiePair;
let csrfToken;
let testAdminId;
let originalHeroImages = null;
const uploadedUrlsToClean = [];

test.before(async () => {
  await connectDatabase();
  const existingSettings = await SiteSettings.findOne({ key: "global" }).lean();
  originalHeroImages = existingSettings?.heroImages || null;

  const app = createApp();
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;

  const testEmail = `test-hero-admin-${Date.now()}@iraaitaa.local`;
  const testPassword = "TestHeroPassword!123";
  const passwordHash = await hashPassword(testPassword);
  const testAdmin = await Admin.create({
    email: testEmail,
    passwordHash,
    isActive: true,
    twoFactorEnabled: false,
  });
  testAdminId = testAdmin._id;

  const loginRes = await fetch(`${baseUrl}/api/admin/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: testEmail, password: testPassword }),
  });
  assert.equal(loginRes.status, 200);
  cookiePair = loginRes.headers.get("set-cookie").split(";")[0];
  csrfToken = (await loginRes.json()).data.csrfToken;
});

test.after(async () => {
  if (originalHeroImages) {
    await SiteSettings.findOneAndUpdate(
      { key: "global" },
      { $set: { heroImages: originalHeroImages } }
    ).catch(() => {});
  } else {
    await SiteSettings.findOneAndUpdate(
      { key: "global" },
      { $set: { heroImages: DEFAULT_HERO_IMAGES } }
    ).catch(() => {});
  }

  for (const url of uploadedUrlsToClean) {
    await safeRemoveLocalUpload(url).catch(() => {});
  }

  if (testAdminId) {
    await AdminSession.deleteMany({ adminId: testAdminId }).catch(() => {});
    await Admin.findByIdAndDelete(testAdminId).catch(() => {});
  }

  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await disconnectDatabase();
});

test("PATCH /api/admin/settings/hero-images rejects unauthenticated and missing CSRF requests", async () => {
  const unauthRes = await fetch(`${baseUrl}/api/admin/settings/hero-images`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ heroImages: DEFAULT_HERO_IMAGES }),
  });
  assert.equal(unauthRes.status, 401);

  const noCsrfRes = await fetch(`${baseUrl}/api/admin/settings/hero-images`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookiePair,
    },
    body: JSON.stringify({ heroImages: DEFAULT_HERO_IMAGES }),
  });
  assert.equal(noCsrfRes.status, 403);
});

test("PATCH /api/admin/settings/hero-images validates 3 images and safe URLs", async () => {
  const tooFewRes = await fetch(`${baseUrl}/api/admin/settings/hero-images`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookiePair,
      "X-CSRF-Token": csrfToken,
    },
    body: JSON.stringify({
      heroImages: DEFAULT_HERO_IMAGES.slice(0, 2),
    }),
  });
  assert.equal(tooFewRes.status, 400);
  assert.equal((await tooFewRes.json()).error.code, "VALIDATION_ERROR");

  const unsafeUrlRes = await fetch(`${baseUrl}/api/admin/settings/hero-images`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookiePair,
      "X-CSRF-Token": csrfToken,
    },
    body: JSON.stringify({
      heroImages: [
        { imageUrl: "javascript:alert(1)", altText: "Bad" },
        DEFAULT_HERO_IMAGES[1],
        DEFAULT_HERO_IMAGES[2],
      ],
    }),
  });
  assert.equal(unsafeUrlRes.status, 400);
  assert.equal((await unsafeUrlRes.json()).error.code, "VALIDATION_ERROR");
});

test("Upload image + PATCH /api/admin/settings/hero-images persists and exposes via /api/site-settings", async () => {
  // 1. Upload a valid minimal JPEG file
  const jpegBytes = Buffer.from([
    0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01,
    0x01, 0x00, 0x00, 0x01, 0x00, 0x01, 0x00, 0x00, 0xff, 0xd9,
  ]);
  const formData = new FormData();
  formData.append(
    "images",
    new Blob([jpegBytes], { type: "image/jpeg" }),
    "hero-test.jpg"
  );

  const uploadRes = await fetch(`${baseUrl}/api/admin/upload`, {
    method: "POST",
    headers: {
      Cookie: cookiePair,
      "X-CSRF-Token": csrfToken,
    },
    body: formData,
  });
  assert.equal(uploadRes.status, 201);
  const uploadBody = await uploadRes.json();
  const uploadedUrl = uploadBody.data.images[0].imageUrl;
  assert.ok(uploadedUrl.startsWith("/uploads/"));
  uploadedUrlsToClean.push(uploadedUrl);

  // 2. Save 3 hero images (uploaded + site + external URL)
  const nextHeroImages = [
    { imageUrl: uploadedUrl, altText: "Custom Uploaded Banner 1" },
    { imageUrl: "/images/editorial-flatlay.jpg", altText: "Banner 2" },
    { imageUrl: "https://example.com/banner-3.jpg", altText: "Banner 3" },
  ];

  const patchRes = await fetch(`${baseUrl}/api/admin/settings/hero-images`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookiePair,
      "X-CSRF-Token": csrfToken,
    },
    body: JSON.stringify({ heroImages: nextHeroImages }),
  });
  assert.equal(patchRes.status, 200);
  const patchBody = await patchRes.json();
  assert.deepEqual(patchBody.data.heroImages, nextHeroImages);

  // 3. Verify public /api/site-settings returns updated 3 hero images
  const publicRes = await fetch(`${baseUrl}/api/site-settings`);
  assert.equal(publicRes.status, 200);
  const publicBody = await publicRes.json();
  assert.deepEqual(publicBody.data.heroImages, nextHeroImages);

  // 4. Verify admin /api/admin/settings returns updated 3 hero images
  const adminSettingsRes = await fetch(`${baseUrl}/api/admin/settings`, {
    headers: { Cookie: cookiePair },
  });
  assert.equal(adminSettingsRes.status, 200);
  const adminSettingsBody = await adminSettingsRes.json();
  assert.deepEqual(adminSettingsBody.data.heroImages, nextHeroImages);
});
