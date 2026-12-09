import test from "node:test";
import assert from "node:assert/strict";
import { siteConfig } from "../src/config/site.js";

test("siteConfig.seo provides comprehensive jewellery keywords and metadata defaults", () => {
  assert.ok(Array.isArray(siteConfig.seo.keywords));
  assert.ok(siteConfig.seo.keywords.length >= 20);
  assert.ok(siteConfig.seo.keywords.includes("Iraaitaa"));
  assert.ok(siteConfig.seo.keywords.includes("anti-tarnish jewelry"));
  assert.ok(siteConfig.seo.keywords.includes("everyday luxury jewelry"));
  assert.ok(siteConfig.seo.defaultTitle.includes("Iraaitaa"));
  assert.ok(siteConfig.seo.defaultDescription.includes("anti-tarnish"));
  assert.ok(siteConfig.seo.defaultOgImage.startsWith("/images/"));
});
