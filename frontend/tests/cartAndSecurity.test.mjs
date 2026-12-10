import test from "node:test";
import assert from "node:assert/strict";
import { sanitizeTextInput, serializeJsonLd } from "../src/utils/sanitize.js";
import {
  calculateDiscountPercentage,
  formatPriceINR,
} from "../src/utils/formatPrice.js";

test("serializeJsonLd escapes script-closing characters to prevent XSS", () => {
  const payload = { name: '</script><script>alert("xss")</script>' };
  const serialized = serializeJsonLd(payload);
  assert.ok(!serialized.includes("</script>"));
  assert.ok(serialized.includes("\\u003c/script>"));
});

test("sanitizeTextInput strips angle brackets and bounds length", () => {
  assert.equal(sanitizeTextInput('  <img src=x onerror="alert(1)">ring  '), "img src=x onerror=\"alert(1)\"ring");
  assert.equal(sanitizeTextInput("a".repeat(300), 120).length, 120);
  assert.equal(sanitizeTextInput(null), "");
});

test("formatPriceINR and calculateDiscountPercentage handle edge values safely", () => {
  assert.equal(formatPriceINR(1500), "₹1,500");
  assert.equal(formatPriceINR(null), "");
  assert.equal(formatPriceINR("invalid"), "");
  assert.equal(calculateDiscountPercentage(1000, 1250), 20);
  assert.equal(calculateDiscountPercentage(1000, 900), 0);
  assert.equal(calculateDiscountPercentage(0, 1000), 100);
});
