import { siteConfig } from "../config/site.js";

const inrFormatter = new Intl.NumberFormat(siteConfig.currency.locale, {
  style: "currency",
  currency: siteConfig.currency.code,
  maximumFractionDigits: 0,
});

/**
 * Formats numeric INR price values consistently across the storefront.
 */
export function formatPriceINR(amount) {
  if (typeof amount !== "number" || Number.isNaN(amount)) {
    return "";
  }
  return inrFormatter.format(amount);
}

/**
 * Calculates whole-number discount percentage when originalPrice > price.
 */
export function calculateDiscountPercentage(price, originalPrice) {
  if (
    typeof price !== "number" ||
    typeof originalPrice !== "number" ||
    originalPrice <= 0 ||
    price >= originalPrice
  ) {
    return 0;
  }
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}
