import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { createApp } from "../src/app.js";
import { connectDatabase, disconnectDatabase } from "../src/config/database.js";
import { Admin } from "../src/models/Admin.model.js";
import { AdminSession } from "../src/models/AdminSession.model.js";
import { Category } from "../src/models/Category.model.js";
import { Subcategory } from "../src/models/Subcategory.model.js";
import { Product } from "../src/models/Product.model.js";
import { ProductImage } from "../src/models/ProductImage.model.js";
import {
  DEFAULT_HERO_IMAGES,
  SiteSettings,
} from "../src/models/SiteSettings.model.js";
import { hashPassword } from "../src/utils/password.js";

let server;
let baseUrl;
let cookiePair;
let csrfToken;
let testAdminId;
let testCategoryId;
let testSubcategoryId;
let activeProduct;
let inactiveProduct;
let originalCustomTags = [];
let originalWelcomePopup = null;

test.before(async () => {
  await connectDatabase();
  const existingSettings = await SiteSettings.findOne({ key: "global" }).lean();
  originalCustomTags = existingSettings?.customProductTags || [];
  originalWelcomePopup = existingSettings?.welcomePopup || {
    isEnabled: false,
    imageUrl: "",
  };
  const app = createApp();
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;

  // Create isolated admin without 2FA for testing
  const testEmail = `test-sec-admin-${Date.now()}@iraaitaa.local`;
  const testPassword = "TestSecurityPassword!123";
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

  // Seed isolated category, subcategory, active product, and inactive product
  const ts = Date.now();
  const catRes = await fetch(`${baseUrl}/api/admin/categories`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookiePair,
      "X-CSRF-Token": csrfToken,
    },
    body: JSON.stringify({
      name: `SecTest Category ${ts}`,
      description: "Security test category",
      displayOrder: 999,
      isActive: true,
    }),
  });
  assert.equal(catRes.status, 201);
  const cat = (await catRes.json()).data;
  testCategoryId = cat.id;

  const subRes = await fetch(`${baseUrl}/api/admin/subcategories`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookiePair,
      "X-CSRF-Token": csrfToken,
    },
    body: JSON.stringify({
      categoryId: testCategoryId,
      name: `SecTest Subcategory ${ts}`,
      displayOrder: 1,
      isActive: true,
    }),
  });
  assert.equal(subRes.status, 201);
  const sub = (await subRes.json()).data;
  testSubcategoryId = sub.id;

  const prod1Res = await fetch(`${baseUrl}/api/admin/products`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookiePair,
      "X-CSRF-Token": csrfToken,
    },
    body: JSON.stringify({
      name: `SecTest Active Ring ${ts}`,
      sku: `SEC-ACT-${ts}`,
      categoryId: testCategoryId,
      subcategoryId: testSubcategoryId,
      price: 5500,
      description: "Active ring for customer API verification.",
      isActive: true,
      isFeatured: true,
      customTags: ["Anti-Tarnish", "Gift Pick"],
      images: [
        {
          imageUrl: "/images/cat-rings.jpg",
          altText: "Ring photo",
          displayOrder: 0,
          isPrimary: true,
        },
      ],
    }),
  });
  assert.equal(prod1Res.status, 201);
  activeProduct = (await prod1Res.json()).data;

  const prod2Res = await fetch(`${baseUrl}/api/admin/products`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookiePair,
      "X-CSRF-Token": csrfToken,
    },
    body: JSON.stringify({
      name: `SecTest Hidden Ring ${ts}`,
      sku: `SEC-HID-${ts}`,
      categoryId: testCategoryId,
      subcategoryId: testSubcategoryId,
      price: 9900,
      description: "Inactive product must never appear on public endpoints.",
      isActive: false,
    }),
  });
  assert.equal(prod2Res.status, 201);
  inactiveProduct = (await prod2Res.json()).data;
});

test.after(async () => {
  if (cookiePair && csrfToken) {
    await fetch(`${baseUrl}/api/admin/auth/logout`, {
      method: "POST",
      headers: { Cookie: cookiePair, "X-CSRF-Token": csrfToken },
    }).catch(() => {});
  }

  for (const prod of [activeProduct, inactiveProduct]) {
    if (prod?.id) {
      await ProductImage.deleteMany({ productId: prod.id }).catch(() => {});
      await Product.deleteMany({ _id: prod.id }).catch(() => {});
    }
  }
  if (testSubcategoryId) {
    await Subcategory.deleteMany({ _id: testSubcategoryId }).catch(() => {});
  }
  if (testCategoryId) {
    await Category.deleteMany({ _id: testCategoryId }).catch(() => {});
  }
  if (testAdminId) {
    await AdminSession.deleteMany({ adminId: testAdminId }).catch(() => {});
    await Admin.deleteMany({ _id: testAdminId }).catch(() => {});
  }
  await SiteSettings.findOneAndUpdate(
    { key: "global" },
    {
      $set: {
        customProductTags: originalCustomTags,
        welcomePopup: originalWelcomePopup,
      },
    }
  ).catch(() => {});

  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await disconnectDatabase();
});

test("Customer module: public catalog, category, product detail, events, and site-settings work and hide inactive items", async () => {
  const [catsRes, subsRes, prodsRes, activeSlugRes, inactiveSlugRes, eventsRes, settingsRes] =
    await Promise.all([
      fetch(`${baseUrl}/api/categories`),
      fetch(`${baseUrl}/api/categories/${activeProduct.category.slug}/subcategories`),
      fetch(`${baseUrl}/api/products?category=${activeProduct.category.slug}&sort=price_asc&limit=20`),
      fetch(`${baseUrl}/api/products/${activeProduct.slug}`),
      fetch(`${baseUrl}/api/products/${inactiveProduct.slug}`),
      fetch(`${baseUrl}/api/events`),
      fetch(`${baseUrl}/api/site-settings`),
    ]);

  assert.equal(catsRes.status, 200);
  assert.equal(subsRes.status, 200);
  assert.equal(prodsRes.status, 200);
  assert.equal(activeSlugRes.status, 200);
  assert.equal(inactiveSlugRes.status, 404);
  assert.equal(eventsRes.status, 200);
  assert.equal(settingsRes.status, 200);

  const prodsBody = await prodsRes.json();
  assert.ok(prodsBody.data.items.some((p) => p.id === activeProduct.id));
  assert.ok(!prodsBody.data.items.some((p) => p.id === inactiveProduct.id));

  const publicItem = await activeSlugRes.json();
  assert.deepEqual(publicItem.data.customTags, ["Anti-Tarnish", "Gift Pick"]);
  for (const removedField of [
    "shortDescription",
    "metalType",
    "purity",
    "weight",
    "size",
    "gemstone",
    "careInstructions",
    "seoTitle",
    "metaDescription",
  ]) {
    assert.equal(
      publicItem.data[removedField],
      undefined,
      `Public product must not expose removed field ${removedField}`
    );
  }

  // Test admin custom tag creation and deletion endpoints
  const tagRes = await fetch(`${baseUrl}/api/admin/settings/custom-tags`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookiePair,
      "X-CSRF-Token": csrfToken,
    },
    body: JSON.stringify({ tag: "Waterproof" }),
  });
  assert.equal(tagRes.status, 201);
  const tagBody = await tagRes.json();
  assert.ok(tagBody.data.customProductTags.includes("Waterproof"));

  const delTagRes = await fetch(`${baseUrl}/api/admin/settings/custom-tags`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookiePair,
      "X-CSRF-Token": csrfToken,
    },
    body: JSON.stringify({ tag: "Gift Pick" }),
  });
  assert.equal(delTagRes.status, 200);
  const delTagBody = await delTagRes.json();
  assert.ok(!delTagBody.data.customProductTags.includes("Gift Pick"));

  const afterDelSlugRes = await fetch(`${baseUrl}/api/products/${activeProduct.slug}`);
  const afterDelSlugBody = await afterDelSlugRes.json();
  assert.deepEqual(afterDelSlugBody.data.customTags, ["Anti-Tarnish"]);

  // Test welcome popup update, unsafe URL rejection, public exposure, and clear
  const badPopupRes = await fetch(`${baseUrl}/api/admin/settings/popup`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookiePair,
      "X-CSRF-Token": csrfToken,
    },
    body: JSON.stringify({ isEnabled: true, imageUrl: "javascript:alert(1)" }),
  });
  assert.equal(badPopupRes.status, 400);

  const okPopupRes = await fetch(`${baseUrl}/api/admin/settings/popup`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookiePair,
      "X-CSRF-Token": csrfToken,
    },
    body: JSON.stringify({
      isEnabled: true,
      imageUrl: "/images/hero-main.jpg",
    }),
  });
  assert.equal(okPopupRes.status, 200);
  const okPopupBody = await okPopupRes.json();
  assert.equal(okPopupBody.data.welcomePopup.isEnabled, true);
  assert.equal(okPopupBody.data.welcomePopup.imageUrl, "/images/hero-main.jpg");
  assert.ok(okPopupBody.data.welcomePopup.updatedAt);

  const pubWithPopup = await (await fetch(`${baseUrl}/api/site-settings`)).json();
  assert.equal(pubWithPopup.data.welcomePopup.isEnabled, true);
  assert.equal(pubWithPopup.data.welcomePopup.imageUrl, "/images/hero-main.jpg");

  const clearPopupRes = await fetch(`${baseUrl}/api/admin/settings/popup`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookiePair,
      "X-CSRF-Token": csrfToken,
    },
    body: JSON.stringify({ isEnabled: false, imageUrl: "" }),
  });
  assert.equal(clearPopupRes.status, 200);
  const clearBody = await clearPopupRes.json();
  assert.equal(clearBody.data.welcomePopup.isEnabled, false);
  assert.equal(clearBody.data.welcomePopup.imageUrl, "");

  const settingsBody = await settingsRes.json();
  assert.equal(typeof settingsBody.data.isSiteOnline, "boolean");
  assert.equal(settingsBody.data.heroImages.length, 3);
  assert.equal(settingsRes.headers.get("cache-control"), "no-store");
});

test("Customer module: resilient against NoSQL operator pollution, NaN/Infinity, regex special chars, and huge queries", async () => {
  const queries = [
    "/api/products?minPrice=abc&maxPrice=Infinity&page=999999999999&limit=999999",
    "/api/products?metal[$ne]=gold&purity[$gt]=&category[$ne]=x",
    `/api/search?q=${encodeURIComponent(".*+?^${}()|[]\\")}`,
    `/api/search?q=${encodeURIComponent("a".repeat(5000))}`,
    "/api/products?excludeId=not-an-object-id",
  ];

  for (const path of queries) {
    const res = await fetch(`${baseUrl}${path}`);
    assert.equal(res.status, 200, `Expected 200 for hardened query ${path}`);
    const body = await res.json();
    assert.equal(body.success, true);
  }

  // Malformed JSON and missing routes return clean structured JSON errors without stack traces
  const badJsonRes = await fetch(`${baseUrl}/api/admin/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{invalid-json",
  });
  assert.equal(badJsonRes.status, 400);
  const badJsonBody = await badJsonRes.json();
  assert.equal(badJsonBody.error.code, "INVALID_JSON");

  const notFoundRes = await fetch(`${baseUrl}/api/nonexistent-endpoint`);
  assert.equal(notFoundRes.status, 404);
  assert.equal(notFoundRes.headers.get("x-powered-by"), null);
  assert.equal(notFoundRes.headers.get("x-content-type-options"), "nosniff");
});

test("Admin & Upload security: blocks unauthenticated, forged cookies, CSRF bypass, unsafe URLs, and path traversal", async () => {
  // 1. All protected admin routes reject missing/forged cookies
  const protectedGets = [
    "/api/admin/dashboard",
    "/api/admin/settings",
    "/api/admin/products",
    "/api/admin/categories",
    "/api/admin/subcategories",
    "/api/admin/events",
  ];
  for (const path of protectedGets) {
    const unauth = await fetch(`${baseUrl}${path}`);
    assert.equal(unauth.status, 401, `Expected 401 for ${path}`);

    const forged = await fetch(`${baseUrl}${path}`, {
      headers: { Cookie: "iraaitaa_admin_sid=forged-invalid-token" },
    });
    assert.equal(forged.status, 401, `Expected 401 for forged cookie on ${path}`);
  }

  // 2. CSRF protection blocks missing token, wrong token, and disallowed Origin
  const noCsrf = await fetch(`${baseUrl}/api/admin/events`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookiePair },
    body: JSON.stringify({
      name: "CSRF Test",
      location: "Ahmedabad",
      eventDate: "2099-01-01",
      eventTime: "10:00 AM",
    }),
  });
  assert.equal(noCsrf.status, 403);

  const badOrigin = await fetch(`${baseUrl}/api/admin/events`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookiePair,
      "X-CSRF-Token": csrfToken,
      Origin: "https://evil-attacker.example",
    },
    body: JSON.stringify({
      name: "Origin Attack",
      location: "Ahmedabad",
      eventDate: "2099-01-01",
      eventTime: "10:00 AM",
    }),
  });
  assert.equal(badOrigin.status, 403);

  // 3. Reject javascript: / path traversal image URLs in products, categories, and hero images
  const xssProdRes = await fetch(`${baseUrl}/api/admin/products`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookiePair,
      "X-CSRF-Token": csrfToken,
    },
    body: JSON.stringify({
      name: "XSS URL Test Ring",
      sku: `SEC-XSS-${Date.now()}`,
      categoryId: testCategoryId,
      subcategoryId: testSubcategoryId,
      price: 1000,
      description: "Testing unsafe image URL rejection",
      images: [{ imageUrl: "javascript:alert(1)", isPrimary: true }],
    }),
  });
  assert.equal(xssProdRes.status, 400);

  const xssCatRes = await fetch(`${baseUrl}/api/admin/categories`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookiePair,
      "X-CSRF-Token": csrfToken,
    },
    body: JSON.stringify({
      name: "XSS Category",
      image: "/uploads/../../.env",
    }),
  });
  assert.equal(xssCatRes.status, 400);

  const xssHeroRes = await fetch(`${baseUrl}/api/admin/settings/hero-images`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookiePair,
      "X-CSRF-Token": csrfToken,
    },
    body: JSON.stringify({
      heroImages: [
        { imageUrl: "data:text/html,<script>alert(1)</script>", altText: "bad" },
        DEFAULT_HERO_IMAGES[1],
        DEFAULT_HERO_IMAGES[2],
      ],
    }),
  });
  assert.equal(xssHeroRes.status, 400);

  // 4. Static upload path traversal does not serve server files
  const traversalRes = await fetch(`${baseUrl}/uploads/%2e%2e/package.json`);
  assert.notEqual(traversalRes.status, 200);
});

test("DDoS & Brute-Force Rate Limiting: blocks excessive failed logins (429) and search floods (429)", async () => {
  // Use a separate app/server instance so rate-limit counters start cleanly
  const rlApp = createApp();
  const rlServer = http.createServer(rlApp);
  await new Promise((resolve) => rlServer.listen(0, "127.0.0.1", resolve));
  const rlBaseUrl = `http://127.0.0.1:${rlServer.address().port}`;

  try {
    // 1. Login brute-force protection: 10 failed attempts allowed, 11th returns 429
    let gotLogin429 = false;
    for (let i = 0; i < 12; i += 1) {
      const res = await fetch(`${rlBaseUrl}/api/admin/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "attacker@example.com",
          password: "wrong-password",
        }),
      });
      if (res.status === 429) {
        gotLogin429 = true;
        const body = await res.json();
        assert.equal(body.error.code, "TOO_MANY_REQUESTS");
        break;
      }
      assert.equal(res.status, 401);
    }
    assert.equal(gotLogin429, true, "Brute-force login attempts must trigger 429");

    // 2. Search flood protection: >60 search requests in 1 minute returns 429
    let gotSearch429 = false;
    for (let i = 0; i < 65; i += 1) {
      const res = await fetch(`${rlBaseUrl}/api/search?q=ring`);
      if (res.status === 429) {
        gotSearch429 = true;
        const body = await res.json();
        assert.equal(body.error.code, "TOO_MANY_REQUESTS");
        break;
      }
      assert.equal(res.status, 200);
    }
    assert.equal(gotSearch429, true, "Search flood must trigger 429");

    // 3. 2FA flood protection: >15 requests in 15 minutes returns 429
    let gotTwoFactor429 = false;
    for (let i = 0; i < 18; i += 1) {
      const res = await fetch(`${rlBaseUrl}/api/admin/auth/2fa/setup`, {
        method: "POST",
      });
      if (res.status === 429) {
        gotTwoFactor429 = true;
        const body = await res.json();
        assert.equal(body.error.code, "TOO_MANY_REQUESTS");
        break;
      }
      assert.equal(res.status, 401);
    }
    assert.equal(gotTwoFactor429, true, "2FA flood must trigger 429");

    // 4. Upload flood protection: >30 upload requests in 10 minutes returns 429
    let gotUpload429 = false;
    for (let i = 0; i < 33; i += 1) {
      const res = await fetch(`${rlBaseUrl}/api/admin/upload`, {
        method: "POST",
      });
      if (res.status === 429) {
        gotUpload429 = true;
        const body = await res.json();
        assert.equal(body.error.code, "TOO_MANY_REQUESTS");
        break;
      }
      assert.equal(res.status, 401);
    }
    assert.equal(gotUpload429, true, "Upload flood must trigger 429");

    // 5. Global /api DDoS protection: >300 requests in 5 minutes returns 429 with RateLimit headers
    let gotGlobalApi429 = false;
    for (let i = 0; i < 310; i += 1) {
      const res = await fetch(`${rlBaseUrl}/api/admin/auth/me`);
      if (i === 0) {
        assert.equal(res.headers.get("ratelimit-limit"), "300");
      }
      if (res.status === 429) {
        gotGlobalApi429 = true;
        const body = await res.json();
        assert.equal(body.error.code, "TOO_MANY_REQUESTS");
        break;
      }
      assert.equal(res.status, 401);
    }
    assert.equal(gotGlobalApi429, true, "Global /api DDoS flood must trigger 429");
  } finally {
    await new Promise((resolve) => rlServer.close(resolve));
  }
});
