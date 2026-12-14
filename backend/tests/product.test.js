import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { createApp } from "../src/app.js";
import { connectDatabase, disconnectDatabase } from "../src/config/database.js";
import { Category } from "../src/models/Category.model.js";
import { Subcategory } from "../src/models/Subcategory.model.js";
import { Admin } from "../src/models/Admin.model.js";
import { AdminSession } from "../src/models/AdminSession.model.js";
import { Product } from "../src/models/Product.model.js";
import { ProductImage } from "../src/models/ProductImage.model.js";
import { hashPassword } from "../src/utils/password.js";
import { safeRemoveLocalUpload } from "../src/services/upload.service.js";
import { isCloudinaryConfigured } from "../src/config/cloudinary.js";

let server;
let baseUrl;
let cookiePair;
let csrfToken;
let testAdminId;
const createdProductIds = [];
const uploadedUrls = [];

test.before(async () => {
  await connectDatabase();
  const app = createApp();
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;

  const testEmail = `test-product-admin-${Date.now()}@iraaitaa.local`;
  const testPassword = "TestProductPassword!123";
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
    body: JSON.stringify({
      email: testEmail,
      password: testPassword,
    }),
  });
  assert.equal(loginRes.status, 200, "Test admin login must succeed");
  cookiePair = loginRes.headers.get("set-cookie").split(";")[0];
  const body = await loginRes.json();
  csrfToken = body.data.csrfToken;
});

test.after(async () => {
  if (cookiePair && csrfToken) {
    await fetch(`${baseUrl}/api/admin/auth/logout`, {
      method: "POST",
      headers: { Cookie: cookiePair, "X-CSRF-Token": csrfToken },
    }).catch(() => {});
  }

  for (const id of createdProductIds) {
    await ProductImage.deleteMany({ productId: id }).catch(() => {});
    await Product.deleteMany({ _id: id }).catch(() => {});
  }
  if (testAdminId) {
    await AdminSession.deleteMany({ adminId: testAdminId }).catch(() => {});
    await Admin.deleteMany({ _id: testAdminId }).catch(() => {});
  }
  for (const url of uploadedUrls) {
    await safeRemoveLocalUpload(url);
  }

  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await disconnectDatabase();
});

test("GET /api/admin/products rejects unauthenticated requests", async () => {
  const res = await fetch(`${baseUrl}/api/admin/products`);
  assert.equal(res.status, 401);
});

test("POST /api/admin/upload rejects spoofed non-image files and accepts valid JPEG", async () => {
  // 1. Spoofed text file with .jpg extension
  const fakeForm = new FormData();
  fakeForm.append(
    "images",
    new Blob(["not-a-real-jpeg"], { type: "image/jpeg" }),
    "spoofed.jpg"
  );
  const badRes = await fetch(`${baseUrl}/api/admin/upload`, {
    method: "POST",
    headers: { Cookie: cookiePair, "X-CSRF-Token": csrfToken },
    body: fakeForm,
  });
  assert.equal(badRes.status, 400);

  // 2. Valid 1x1 JPEG image
  const validJpegBytes = Buffer.from(
    "/9j/4AAQSkZJRgABAQAASABIAAD/4QBMRXhpZgAATU0AKgAAAAgAAYdpAAQAAAABAAAAGgAAAAAAA6ABAAMAAAABAAEAAKACAAQAAAABAAAAAaADAAQAAAABAAAAAQAAAAD/7QA4UGhvdG9zaG9wIDMuMAA4QklNBAQAAAAAAAA4QklNBCUAAAAAABDUHYzZjwCyBOmACZjs+EJ+/8AAEQgAAQABAwEiAAIRAQMRAf/EAB8AAAEFAQEBAQEBAAAAAAAAAAABAgMEBQYHCAkKC//EALUQAAIBAwMCBAMFBQQEAAABfQECAwAEEQUSITFBBhNRYQcicRQygZGhCCNCscEVUtHwJDNicoIJChYXGBkaJSYnKCkqNDU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6g4SFhoeIiYqSk5SVlpeYmZqio6Slpqeoqaqys7S1tre4ubrCw8TFxsfIycrS09TV1tfY2drh4uPk5ebn6Onq8fLz9PX29/j5+v/EAB8BAAMBAQEBAQEBAQEAAAAAAAABAgMEBQYHCAkKC//EALURAAIBAgQEAwQHBQQEAAECdwABAgMRBAUhMQYSQVEHYXETIjKBCBRCkaGxwQkjM1LwFWJy0QoWJDThJfEXGBkaJicoKSo1Njc4OTpDREVGR0hJSlNUVVZXWFlaY2RlZmdoaWpzdHV2d3h5eoKDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uLj5OXm5+jp6vLz9PX29/j5+v/bAEMAAgICAgICAwICAwUDAwMFBgUFBQUGCAYGBgYGCAoICAgICAgKCgoKCgoKCgwMDAwMDA4ODg4ODw8PDw8PDw8PD//bAEMBAgICBAQEBwQEBxALCQsQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEP/dAAQAAf/aAAwDAQACEQMRAD8A/fyiiigD/9k=",
    "base64"
  );
  const validForm = new FormData();
  validForm.append(
    "images",
    new Blob([validJpegBytes], { type: "image/jpeg" }),
    "ring-sample.jpg"
  );
  const okRes = await fetch(`${baseUrl}/api/admin/upload`, {
    method: "POST",
    headers: { Cookie: cookiePair, "X-CSRF-Token": csrfToken },
    body: validForm,
  });
  assert.equal(okRes.status, 201);
  const okBody = await okRes.json();
  assert.equal(okBody.data.images.length, 1);
  const uploadedUrl = okBody.data.images[0].imageUrl;
  if (isCloudinaryConfigured()) {
    assert.match(
      uploadedUrl,
      /^https:\/\/res\.cloudinary\.com\/.+\/image\/upload\//
    );
  } else {
    assert.match(uploadedUrl, /^\/uploads\/.+\.jpg$/);
  }
  uploadedUrls.push(uploadedUrl);
});

test("Product CRUD lifecycle, relationship checks, duplicate guards, and soft delete", async () => {
  const rawCategories = await Category.find({ isActive: true }).sort({ _id: 1 });
  assert.ok(rawCategories.length >= 2, "Need at least 2 active seeded categories");
  const cat1 = rawCategories[0].toJSON();
  const cat2 = rawCategories[1].toJSON();
  const sub1Doc = await Subcategory.findOne({ categoryId: cat1.id, isActive: true }).sort({ _id: 1 });
  const sub2Doc = await Subcategory.findOne({ categoryId: cat2.id, isActive: true }).sort({ _id: 1 });
  assert.ok(sub1Doc && sub2Doc, "Need seeded subcategories for both categories");
  const sub1 = sub1Doc.toJSON();
  const sub2 = sub2Doc.toJSON();

  const uniqueSuffix = Date.now();

  // 1. Mismatched subcategory rejected
  const mismatchRes = await fetch(`${baseUrl}/api/admin/products`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookiePair,
      "X-CSRF-Token": csrfToken,
    },
    body: JSON.stringify({
      name: "Test Mismatch Ring",
      sku: `TST-MISMATCH-${uniqueSuffix}`,
      categoryId: cat1.id,
      subcategoryId: sub2.id,
      price: 15000,
      description: "Testing invalid subcategory relation.",
    }),
  });
  assert.equal(mismatchRes.status, 400);

  // 2. Invalid originalPrice < price rejected
  const badPriceRes = await fetch(`${baseUrl}/api/admin/products`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookiePair,
      "X-CSRF-Token": csrfToken,
    },
    body: JSON.stringify({
      name: "Test Bad Price Ring",
      sku: `TST-PRICE-${uniqueSuffix}`,
      categoryId: cat1.id,
      subcategoryId: sub1.id,
      price: 20000,
      originalPrice: 15000,
      description: "Testing invalid original price.",
    }),
  });
  assert.equal(badPriceRes.status, 400);

  // 3. Create valid product with uploaded image
  const createRes = await fetch(`${baseUrl}/api/admin/products`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookiePair,
      "X-CSRF-Token": csrfToken,
    },
    body: JSON.stringify({
      name: `Test Solitaire Piece ${uniqueSuffix}`,
      sku: `TST-SOL-${uniqueSuffix}`,
      categoryId: cat1.id,
      subcategoryId: sub1.id,
      price: 45500,
      originalPrice: 49900,
      shortDescription: "Handcrafted test solitaire ring.",
      description: "Detailed test product description in 18K gold.",
      metalType: "18K Yellow Gold",
      purity: "18K (750)",
      weight: 3.5,
      weightUnit: "g",
      availability: "IN_STOCK",
      stockQuantity: 4,
      isActive: true,
      isFeatured: true,
      isBestSeller: true,
      isTopRated: true,
      isTrending: true,
      images: [
        {
          imageUrl: uploadedUrls[0],
          altText: "Primary ring photo",
          displayOrder: 0,
          isPrimary: true,
        },
      ],
    }),
  });
  assert.equal(createRes.status, 201);
  const createdBody = await createRes.json();
  const product = createdBody.data;
  createdProductIds.push(product.id);
  assert.equal(product.price, 45500);
  assert.equal(product.images.length, 1);
  assert.equal(product.stockQuantity, 4);
  assert.equal(product.isBestSeller, true);
  assert.equal(product.isTopRated, true);
  assert.equal(product.isTrending, true);
  assert.ok(product.seoTitle.includes("Iraaitaa"));

  // 3b. Public endpoints expose tags and stockQuantity
  const publicSlugRes = await fetch(
    `${baseUrl}/api/products/${product.slug}`
  );
  assert.equal(publicSlugRes.status, 200);
  const publicSlugBody = await publicSlugRes.json();
  assert.equal(publicSlugBody.data.availability, "in_stock");
  assert.equal(publicSlugBody.data.stockQuantity, 4);
  assert.equal(publicSlugBody.data.isBestSeller, true);
  assert.equal(publicSlugBody.data.isTopRated, true);
  assert.equal(publicSlugBody.data.isTrending, true);

  const publicFilterRes = await fetch(
    `${baseUrl}/api/products?isTopRated=true&isTrending=true&limit=20`
  );
  assert.equal(publicFilterRes.status, 200);
  const publicFilterBody = await publicFilterRes.json();
  assert.ok(
    publicFilterBody.data.items.some((item) => item.id === product.id),
    "Public filter should include product matching isTopRated and isTrending"
  );

  // 3c. Invalid stockQuantity outside 1..10 is rejected
  const badStockRes = await fetch(`${baseUrl}/api/admin/products/${product.id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookiePair,
      "X-CSRF-Token": csrfToken,
    },
    body: JSON.stringify({
      name: product.name,
      slug: product.slug,
      sku: product.sku,
      categoryId: cat1.id,
      subcategoryId: sub1.id,
      price: 45500,
      description: product.description,
      availability: "IN_STOCK",
      stockQuantity: 11,
    }),
  });
  assert.equal(badStockRes.status, 400);

  // 4. Duplicate SKU rejected with 409
  const dupSkuRes = await fetch(`${baseUrl}/api/admin/products`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookiePair,
      "X-CSRF-Token": csrfToken,
    },
    body: JSON.stringify({
      name: `Another Product ${uniqueSuffix}`,
      sku: product.sku,
      categoryId: cat1.id,
      subcategoryId: sub1.id,
      price: 12000,
      description: "Duplicate SKU test.",
    }),
  });
  assert.equal(dupSkuRes.status, 409);

  // 5. Update price & description
  const updateRes = await fetch(`${baseUrl}/api/admin/products/${product.id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookiePair,
      "X-CSRF-Token": csrfToken,
    },
    body: JSON.stringify({
      name: product.name,
      slug: product.slug,
      sku: product.sku,
      categoryId: cat1.id,
      subcategoryId: sub1.id,
      price: 47000,
      originalPrice: 52000,
      shortDescription: "Updated short summary.",
      description: "Updated full product description.",
      availability: "MADE_TO_ORDER",
      stockQuantity: 3,
      isActive: true,
      isBestSeller: false,
      isTopRated: false,
      isTrending: true,
      images: product.images.map((img) => ({
        imageUrl: img.imageUrl,
        altText: img.altText,
        displayOrder: img.displayOrder,
        isPrimary: img.isPrimary,
      })),
    }),
  });
  assert.equal(updateRes.status, 200);
  const updatedBody = await updateRes.json();
  assert.equal(updatedBody.data.price, 47000);
  assert.equal(updatedBody.data.availability, "MADE_TO_ORDER");
  assert.equal(updatedBody.data.stockQuantity, null);
  assert.equal(updatedBody.data.isBestSeller, false);
  assert.equal(updatedBody.data.isTopRated, false);
  assert.equal(updatedBody.data.isTrending, true);

  // 6. Toggle status to inactive
  const statusRes = await fetch(
    `${baseUrl}/api/admin/products/${product.id}/status`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Cookie: cookiePair,
        "X-CSRF-Token": csrfToken,
      },
      body: JSON.stringify({ isActive: false }),
    }
  );
  assert.equal(statusRes.status, 200);
  const statusBody = await statusRes.json();
  assert.equal(statusBody.data.isActive, false);

  // 7. Soft delete product
  const deleteRes = await fetch(`${baseUrl}/api/admin/products/${product.id}`, {
    method: "DELETE",
    headers: { Cookie: cookiePair, "X-CSRF-Token": csrfToken },
  });
  assert.equal(deleteRes.status, 200);

  // 8. Soft deleted product returns 404 on admin GET
  const afterDeleteRes = await fetch(
    `${baseUrl}/api/admin/products/${product.id}`,
    {
      headers: { Cookie: cookiePair },
    }
  );
  assert.equal(afterDeleteRes.status, 404);
});
