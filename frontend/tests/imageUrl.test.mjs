import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  cloudinaryImageLoader,
  isCloudinaryUrl,
  optimizeCloudinaryUrl,
} from "../src/utils/imageUrl.js";

const frontendRoot = path.resolve(import.meta.dirname, "..");

test("isCloudinaryUrl detects res.cloudinary.com HTTPS URLs only", () => {
  assert.equal(
    isCloudinaryUrl(
      "https://res.cloudinary.com/sigmjnzw/image/upload/v1/iraaitaa/products/ring.jpg"
    ),
    true
  );
  assert.equal(isCloudinaryUrl("/images/hero-main.jpg"), false);
  assert.equal(isCloudinaryUrl("/uploads/test.jpg"), false);
  assert.equal(isCloudinaryUrl("https://example.com/ring.jpg"), false);
  assert.equal(isCloudinaryUrl(null), false);
});

test("optimizeCloudinaryUrl injects f_auto,q_auto and optional width without duplicating transforms", () => {
  const raw =
    "https://res.cloudinary.com/sigmjnzw/image/upload/v1797/iraaitaa/products/ring.jpg";
  assert.equal(
    optimizeCloudinaryUrl(raw),
    "https://res.cloudinary.com/sigmjnzw/image/upload/f_auto,q_auto/v1797/iraaitaa/products/ring.jpg"
  );

  const alreadyOptimized =
    "https://res.cloudinary.com/sigmjnzw/image/upload/f_auto,q_auto/v1797/iraaitaa/products/ring.jpg";
  assert.equal(
    optimizeCloudinaryUrl(alreadyOptimized, { width: 640 }),
    "https://res.cloudinary.com/sigmjnzw/image/upload/f_auto,q_auto,w_640,c_limit/v1797/iraaitaa/products/ring.jpg"
  );

  assert.equal(
    optimizeCloudinaryUrl("/images/hero-main.jpg", { width: 640 }),
    "/images/hero-main.jpg"
  );
});

test("cloudinaryImageLoader generates responsive CDN URLs", () => {
  const url = cloudinaryImageLoader({
    src: "https://res.cloudinary.com/sigmjnzw/image/upload/f_auto,q_auto/v1797/iraaitaa/banners/hero-main.jpg",
    width: 1080,
    quality: 80,
  });
  assert.equal(
    url,
    "https://res.cloudinary.com/sigmjnzw/image/upload/f_auto,q_80,w_1080,c_limit/v1797/iraaitaa/banners/hero-main.jpg"
  );
});

test("Cloudinary image components use crossOrigin=anonymous to prevent third-party cookies", () => {
  for (const relPath of [
    "src/components/ui/OptimizedImage.jsx",
    "src/components/home/HeroSlider.jsx",
    "src/components/layout/WelcomePopup.jsx",
  ]) {
    const content = fs.readFileSync(path.join(frontendRoot, relPath), "utf8");
    assert.ok(
      content.includes('crossOrigin="anonymous"') ||
        content.includes('? "anonymous"'),
      `${relPath} must set crossOrigin="anonymous" for Cloudinary requests`
    );
  }
});
