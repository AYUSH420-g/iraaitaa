"use server";

import { revalidatePath } from "next/cache";

/**
 * Invalidates affected public storefront caches after admin product mutations.
 */
export async function revalidateStorefrontPaths(productSlug = "") {
  revalidatePath("/", "layout");
  revalidatePath("/products");
  revalidatePath("/collections");
  revalidatePath("/events");
  revalidatePath("/events/past");
  revalidatePath("/anti-tarnish-jewellery");
  revalidatePath("/collections/[category]", "page");
  revalidatePath("/collections/[category]/[subcategory]", "page");
  revalidatePath("/sitemap.xml");

  if (productSlug) {
    revalidatePath(`/products/${productSlug}`, "page");
  } else {
    revalidatePath("/products/[slug]", "page");
  }
}
