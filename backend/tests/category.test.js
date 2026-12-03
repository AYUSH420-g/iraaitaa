import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { createApp } from "../src/app.js";
import { connectDatabase, disconnectDatabase } from "../src/config/database.js";
import { Category } from "../src/models/Category.model.js";
import { Subcategory } from "../src/models/Subcategory.model.js";
import { Product } from "../src/models/Product.model.js";
import { ProductImage } from "../src/models/ProductImage.model.js";

let server;
let baseUrl;
let cookiePair;
let csrfToken;
const cleanupProductIds = [];
const cleanupSubcategoryIds = [];
const cleanupCategoryIds = [];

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
  if (cookiePair && csrfToken) {
    await fetch(`${baseUrl}/api/admin/auth/logout`, {
      method: "POST",
      headers: { Cookie: cookiePair, "X-CSRF-Token": csrfToken },
    }).catch(() => {});
  }

  for (const id of cleanupProductIds) {
    await ProductImage.deleteMany({ productId: id }).catch(() => {});
    await Product.deleteMany({ _id: id }).catch(() => {});
  }
  for (const id of cleanupSubcategoryIds) {
    await Subcategory.deleteMany({ _id: id }).catch(() => {});
  }
  for (const id of cleanupCategoryIds) {
    await Category.deleteMany({ _id: id }).catch(() => {});
  }

  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await disconnectDatabase();
});

test("Category and Subcategory CRUD, reorder, and safe deletion with product reassignment", async () => {
  const ts = Date.now();

  // 1. Create Category
  const catRes = await fetch(`${baseUrl}/api/admin/categories`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookiePair,
      "X-CSRF-Token": csrfToken,
    },
    body: JSON.stringify({
      name: `Test Anklets ${ts}`,
      image: "/images/cat-bracelets.jpg",
      imageAlt: "Test anklets banner",
      description: "Test category description",
      displayOrder: 99,
      isActive: true,
    }),
  });
  assert.equal(catRes.status, 201);
  const cat = (await catRes.json()).data;
  cleanupCategoryIds.push(cat.id);

  // 2. Duplicate slug rejected
  const dupCatRes = await fetch(`${baseUrl}/api/admin/categories`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookiePair,
      "X-CSRF-Token": csrfToken,
    },
    body: JSON.stringify({
      name: `Duplicate ${ts}`,
      slug: cat.slug,
      image: "/images/cat-bracelets.jpg",
    }),
  });
  assert.equal(dupCatRes.status, 409);

  // 3. Create 2 Subcategories under the new category
  const sub1Res = await fetch(`${baseUrl}/api/admin/subcategories`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookiePair,
      "X-CSRF-Token": csrfToken,
    },
    body: JSON.stringify({
      categoryId: cat.id,
      name: `Silver Anklets ${ts}`,
      displayOrder: 1,
      isActive: true,
    }),
  });
  assert.equal(sub1Res.status, 201);
  const sub1 = (await sub1Res.json()).data;
  cleanupSubcategoryIds.push(sub1.id);

  const sub2Res = await fetch(`${baseUrl}/api/admin/subcategories`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookiePair,
      "X-CSRF-Token": csrfToken,
    },
    body: JSON.stringify({
      categoryId: cat.id,
      name: `Gold Anklets ${ts}`,
      displayOrder: 2,
      isActive: true,
    }),
  });
  assert.equal(sub2Res.status, 201);
  const sub2 = (await sub2Res.json()).data;
  cleanupSubcategoryIds.push(sub2.id);

  // 4. Reorder subcategories
  const reorderSubRes = await fetch(`${baseUrl}/api/admin/subcategories/reorder`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookiePair,
      "X-CSRF-Token": csrfToken,
    },
    body: JSON.stringify({
      items: [
        { id: sub2.id, displayOrder: 0 },
        { id: sub1.id, displayOrder: 1 },
      ],
    }),
  });
  assert.equal(reorderSubRes.status, 200);

  // 5. Reorder categories
  const reorderCatRes = await fetch(`${baseUrl}/api/admin/categories/reorder`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookiePair,
      "X-CSRF-Token": csrfToken,
    },
    body: JSON.stringify({
      items: [{ id: cat.id, displayOrder: 50 }],
    }),
  });
  assert.equal(reorderCatRes.status, 200);

  // 6. Cannot delete category that still has subcategories
  const blockedCatDelRes = await fetch(
    `${baseUrl}/api/admin/categories/${cat.id}`,
    {
      method: "DELETE",
      headers: { Cookie: cookiePair, "X-CSRF-Token": csrfToken },
    }
  );
  assert.equal(blockedCatDelRes.status, 409);

  // 7. Create a product in sub1
  const prodRes = await fetch(`${baseUrl}/api/admin/products`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookiePair,
      "X-CSRF-Token": csrfToken,
    },
    body: JSON.stringify({
      name: `Test Anklet Piece ${ts}`,
      sku: `TST-ANK-${ts}`,
      categoryId: cat.id,
      subcategoryId: sub1.id,
      price: 3999,
      description: "Test anklet product",
    }),
  });
  assert.equal(prodRes.status, 201);
  const prod = (await prodRes.json()).data;
  cleanupProductIds.push(prod.id);

  // 8. Cannot delete sub1 without reassigning its product
  const blockedSubDelRes = await fetch(
    `${baseUrl}/api/admin/subcategories/${sub1.id}`,
    {
      method: "DELETE",
      headers: { Cookie: cookiePair, "X-CSRF-Token": csrfToken },
    }
  );
  assert.equal(blockedSubDelRes.status, 409);

  // 9. Delete sub1 WITH reassignToSubcategoryId = sub2.id
  const reassignDelRes = await fetch(
    `${baseUrl}/api/admin/subcategories/${sub1.id}`,
    {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        Cookie: cookiePair,
        "X-CSRF-Token": csrfToken,
      },
      body: JSON.stringify({ reassignToSubcategoryId: sub2.id }),
    }
  );
  assert.equal(reassignDelRes.status, 200);

  const movedProd = await Product.findById(prod.id);
  assert.equal(String(movedProd.subcategoryId), sub2.id);

  // 10. Clean up product -> sub2 -> cat via API
  await ProductImage.deleteMany({ productId: prod.id });
  await Product.deleteOne({ _id: prod.id });
  const delSub2 = await fetch(`${baseUrl}/api/admin/subcategories/${sub2.id}`, {
    method: "DELETE",
    headers: { Cookie: cookiePair, "X-CSRF-Token": csrfToken },
  });
  assert.equal(delSub2.status, 200);

  const delCat = await fetch(`${baseUrl}/api/admin/categories/${cat.id}`, {
    method: "DELETE",
    headers: { Cookie: cookiePair, "X-CSRF-Token": csrfToken },
  });
  assert.equal(delCat.status, 200);
});
