import test from "node:test";
import assert from "node:assert/strict";
import {
  buildCloudinaryOptimizedUrl,
  extractCloudinaryPublicId,
} from "../src/config/cloudinary.js";
import { env } from "../src/config/env.js";

test("buildCloudinaryOptimizedUrl injects f_auto,q_auto once", () => {
  const raw =
    "https://res.cloudinary.com/demo/image/upload/v123456/iraaitaa/ring.jpg";
  const optimized = buildCloudinaryOptimizedUrl(raw);
  assert.equal(
    optimized,
    "https://res.cloudinary.com/demo/image/upload/f_auto,q_auto/v123456/iraaitaa/ring.jpg"
  );
  assert.equal(buildCloudinaryOptimizedUrl(optimized), optimized);
});

test("extractCloudinaryPublicId extracts public_id from transformed and raw Cloudinary URLs", () => {
  if (!env.cloudinary.cloudName) return;

  const cloud = env.cloudinary.cloudName;
  assert.equal(
    extractCloudinaryPublicId(
      `https://res.cloudinary.com/${cloud}/image/upload/f_auto,q_auto/v1797235828/iraaitaa/products/sample-ring.jpg`
    ),
    "iraaitaa/products/sample-ring"
  );
  assert.equal(
    extractCloudinaryPublicId(
      `https://res.cloudinary.com/${cloud}/image/upload/v1797235828/iraaitaa/ring.png`
    ),
    "iraaitaa/ring"
  );
  assert.equal(
    extractCloudinaryPublicId("https://example.com/image.jpg"),
    null
  );
});
