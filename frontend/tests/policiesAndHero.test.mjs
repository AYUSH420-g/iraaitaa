import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const frontendRoot = path.resolve(import.meta.dirname, "..");

function readFrontendFile(relativePath) {
  return fs.readFileSync(path.join(frontendRoot, relativePath), "utf8");
}

test("HeroSection removes requested Quiet Luxury and 18K/22K copy", () => {
  const heroSource = readFrontendFile("src/components/home/HeroSection.jsx");
  assert.ok(!heroSource.includes("Quiet Luxury, Crafted for Every Moment"));
  assert.ok(
    !heroSource.includes(
      "Discover 18K and 22K gold silhouettes alongside luminous 925"
    )
  );
  assert.ok(heroSource.includes("siteConfig.brand.tagline"));
  assert.ok(heroSource.includes("Explore All Pieces"));
  assert.ok(heroSource.includes("View Collections"));
});

test("Privacy Policy page includes Iraaitaa rules and effective date", () => {
  const privacySource = readFrontendFile("src/app/privacy-policy/page.jsx");
  assert.ok(privacySource.includes("iraaitaa.com"));
  assert.ok(privacySource.includes("01/01/2027"));
  assert.ok(privacySource.includes("Name and date of birth"));
  assert.ok(privacySource.includes("siteConfig.contact.email"));
});

test("Terms, Shipping & Return Policy page has consistent Iraaitaa rules without placeholders", () => {
  const termsSource = readFrontendFile("src/app/terms/page.jsx");
  assert.ok(!termsSource.includes("LiLi Origin"));
  assert.ok(!termsSource.includes("[24 / 48]"));
  assert.ok(!termsSource.includes("[your WhatsApp / email]"));
  assert.ok(!termsSource.includes("24 day(s)"));
  assert.ok(termsSource.includes("3–4 working days"));
  assert.ok(termsSource.includes("4–7 working days"));
  assert.ok(termsSource.includes("10–12 working days"));
  assert.ok(termsSource.includes("₹999"));
  assert.ok(termsSource.includes("₹59"));
  assert.ok(termsSource.includes("₹50"));
  assert.ok(termsSource.includes("48 hours of delivery"));
  assert.ok(termsSource.includes("unboxing video"));
  assert.ok(termsSource.includes("we do not accept order cancellations"));
});
