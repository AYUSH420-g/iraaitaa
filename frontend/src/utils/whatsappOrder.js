import { buildWhatsAppEnquiryUrl, siteConfig } from "../config/site.js";

const PINCODE_REGEX = /^\d{6}$/;
const inrFormatter = new Intl.NumberFormat(siteConfig.currency.locale, {
  style: "currency",
  currency: siteConfig.currency.code,
  maximumFractionDigits: 0,
});

function formatCurrency(amount) {
  return typeof amount === "number" && !Number.isNaN(amount)
    ? inrFormatter.format(amount)
    : "";
}

/**
 * Validates required delivery fields before launching WhatsApp cart checkout.
 */
export function validateDeliveryDetails({ address, city, pincode }) {
  const cleanAddress = typeof address === "string" ? address.trim() : "";
  const cleanCity = typeof city === "string" ? city.trim() : "";
  const cleanPincode = typeof pincode === "string" ? pincode.trim() : "";

  const errors = {};

  if (!cleanAddress) {
    errors.address = "Delivery address is required.";
  } else if (cleanAddress.length < 5) {
    errors.address = "Please enter your complete delivery address.";
  }

  if (!cleanCity) {
    errors.city = "City is required.";
  } else if (cleanCity.length < 2) {
    errors.city = "Please enter a valid city name.";
  }

  if (!cleanPincode) {
    errors.pincode = "Pincode is required.";
  } else if (!PINCODE_REGEX.test(cleanPincode)) {
    errors.pincode = "Please enter a valid 6-digit pincode.";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    values: {
      address: cleanAddress,
      city: cleanCity,
      pincode: cleanPincode,
    },
  };
}

/**
 * Validates that the user has agreed to the Terms & Conditions and Privacy Policy
 * before initiating a WhatsApp enquiry.
 */
export function validateWhatsAppConsent(accepted) {
  const valid = accepted === true;
  return {
    valid,
    error: valid
      ? undefined
      : "Please agree to the Terms & Conditions and Privacy Policy to continue.",
  };
}

/**
 * Builds the WhatsApp message containing cart items, subtotal, and delivery address.
 */
export function buildCartWhatsAppMessage({
  items = [],
  subtotal = 0,
  address = "",
  city = "",
  pincode = "",
}) {
  const itemLines = items.map(
    (item, idx) =>
      `${idx + 1}. ${item.name}${
        item.sku ? ` (SKU: ${item.sku})` : ""
      } — Qty: ${item.quantity} — ${formatCurrency(item.price * item.quantity)}`
  );

  return [
    `Hello ${siteConfig.brand.name} Concierge, I would like to order / enquire about these pieces from my bag:`,
    "",
    ...itemLines,
    "",
    `Total: ${formatCurrency(subtotal)}`,
    "",
    "Delivery Details:",
    `Address: ${String(address).trim()}`,
    `City: ${String(city).trim()}`,
    `Pincode: ${String(pincode).trim()}`,
  ].join("\n");
}

/**
 * Builds the full WhatsApp redirect URL with cart items and delivery details.
 */
export function buildCartWhatsAppUrl(params) {
  return buildWhatsAppEnquiryUrl(buildCartWhatsAppMessage(params));
}
