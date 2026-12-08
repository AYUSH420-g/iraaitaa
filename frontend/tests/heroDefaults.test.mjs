import test from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_HERO_IMAGES,
  normalizeHeroImages,
} from "../src/config/heroDefaults.js";

test("normalizeHeroImages returns 3 default slides when input is missing or partial", () => {
  assert.deepEqual(normalizeHeroImages(), DEFAULT_HERO_IMAGES);
  assert.deepEqual(normalizeHeroImages([]), DEFAULT_HERO_IMAGES);

  const partial = normalizeHeroImages([{ imageUrl: "/uploads/custom-1.jpg", altText: "Slide 1" }]);
  assert.equal(partial.length, 3);
  assert.deepEqual(partial[0], { imageUrl: "/uploads/custom-1.jpg", altText: "Slide 1" });
  assert.deepEqual(partial[1], DEFAULT_HERO_IMAGES[1]);
  assert.deepEqual(partial[2], DEFAULT_HERO_IMAGES[2]);
});

test("normalizeHeroImages preserves 3 custom slides and falls back blank alt text", () => {
  const custom = normalizeHeroImages([
    { imageUrl: "/uploads/a.jpg", altText: "A" },
    { imageUrl: "/uploads/b.jpg", altText: "" },
    { imageUrl: "https://cdn.example.com/c.jpg", altText: "C" },
  ]);
  assert.equal(custom.length, 3);
  assert.deepEqual(custom[0], { imageUrl: "/uploads/a.jpg", altText: "A" });
  assert.deepEqual(custom[1], {
    imageUrl: "/uploads/b.jpg",
    altText: DEFAULT_HERO_IMAGES[1].altText,
  });
  assert.deepEqual(custom[2], {
    imageUrl: "https://cdn.example.com/c.jpg",
    altText: "C",
  });
});
