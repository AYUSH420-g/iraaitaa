import test from "node:test";
import assert from "node:assert/strict";
import {
  buildCartWhatsAppMessage,
  buildCartWhatsAppUrl,
  validateDeliveryDetails,
  validateWhatsAppConsent,
} from "../src/utils/whatsappOrder.js";

test("validateDeliveryDetails enforces required address, city, and 6-digit pincode", () => {
  const emptyRes = validateDeliveryDetails({
    address: "   ",
    city: "",
    pincode: "",
  });
  assert.equal(emptyRes.valid, false);
  assert.ok(emptyRes.errors.address);
  assert.ok(emptyRes.errors.city);
  assert.ok(emptyRes.errors.pincode);

  const badPinRes = validateDeliveryDetails({
    address: "12 Heritage Villa, CG Road",
    city: "Ahmedabad",
    pincode: "3800",
  });
  assert.equal(badPinRes.valid, false);
  assert.equal(badPinRes.errors.address, undefined);
  assert.equal(badPinRes.errors.city, undefined);
  assert.match(badPinRes.errors.pincode, /6-digit/i);

  const okRes = validateDeliveryDetails({
    address: "  12 Heritage Villa, CG Road  ",
    city: "  Ahmedabad ",
    pincode: " 380009 ",
  });
  assert.equal(okRes.valid, true);
  assert.deepEqual(okRes.values, {
    address: "12 Heritage Villa, CG Road",
    city: "Ahmedabad",
    pincode: "380009",
  });
});

test("buildCartWhatsAppUrl encodes cart items, total, address, city, and pincode", () => {
  const items = [
    {
      id: "1",
      name: "18K Solitaire Ring",
      sku: "IRA-RNG-101",
      price: 45500,
      quantity: 2,
    },
    {
      id: "2",
      name: "Pearl Drop Earrings",
      sku: "",
      price: 12000,
      quantity: 1,
    },
  ];
  const subtotal = 103000;

  const message = buildCartWhatsAppMessage({
    items,
    subtotal,
    address: "12 Heritage Villa, CG Road",
    city: "Ahmedabad",
    pincode: "380009",
  });

  assert.match(message, /1\. 18K Solitaire Ring \(SKU: IRA-RNG-101\) — Qty: 2/);
  assert.match(message, /2\. Pearl Drop Earrings — Qty: 1/);
  assert.match(message, /Address: 12 Heritage Villa, CG Road/);
  assert.match(message, /City: Ahmedabad/);
  assert.match(message, /Pincode: 380009/);

  const url = buildCartWhatsAppUrl({
    items,
    subtotal,
    address: "12 Heritage Villa, CG Road",
    city: "Ahmedabad",
    pincode: "380009",
  });

  const parsed = new URL(url);
  assert.equal(parsed.hostname, "wa.me");
  const decodedText = parsed.searchParams.get("text");
  assert.ok(decodedText);
  assert.ok(decodedText.includes("18K Solitaire Ring"));
  assert.ok(decodedText.includes("Address: 12 Heritage Villa, CG Road"));
  assert.ok(decodedText.includes("City: Ahmedabad"));
  assert.ok(decodedText.includes("Pincode: 380009"));
});

test("validateWhatsAppConsent requires explicit acceptance of terms and privacy policy", () => {
  const unchecked = validateWhatsAppConsent(false);
  assert.equal(unchecked.valid, false);
  assert.match(unchecked.error, /Terms & Conditions and Privacy Policy/i);

  const undefinedVal = validateWhatsAppConsent(undefined);
  assert.equal(undefinedVal.valid, false);

  const checked = validateWhatsAppConsent(true);
  assert.equal(checked.valid, true);
  assert.equal(checked.error, undefined);
});
