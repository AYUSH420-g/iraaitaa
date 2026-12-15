import { cache } from "react";
import { API_ENDPOINTS } from "@/config/routes";
import { apiRequest } from "@/services/apiClient";

const fetchCategoriesCached = cache(async () => {
  return apiRequest(API_ENDPOINTS.CATEGORIES);
});

/**
 * Returns active categories sorted by displayOrder from the backend API.
 */
export async function getCategories({ signal } = {}) {
  try {
    const payload = signal
      ? await apiRequest(API_ENDPOINTS.CATEGORIES, { signal })
      : await fetchCategoriesCached();
    return payload?.data || [];
  } catch (err) {
    if (err?.name === "AbortError") throw err;
    return [];
  }
}

/**
 * Returns a single active category by slug, or null if not found.
 */
export async function getCategoryBySlug(slug, { signal } = {}) {
  const categories = await getCategories({ signal });
  return categories.find((cat) => cat.slug === slug) || null;
}

/**
 * Returns active subcategories filtered by categoryId or categorySlug, sorted by displayOrder.
 */
export async function getSubcategories(categoryIdentifier, { signal } = {}) {
  try {
    if (categoryIdentifier && typeof categoryIdentifier === "string") {
      const payload = await apiRequest(
        API_ENDPOINTS.CATEGORY_SUBCATEGORIES(categoryIdentifier),
        { signal }
      );
      return payload?.data || [];
    }

    const categories = await getCategories({ signal });
    const allSubs = [];
    for (const cat of categories) {
      if (categoryIdentifier && String(cat.id) !== String(categoryIdentifier)) {
        continue;
      }
      for (const sub of cat.subcategories || []) {
        allSubs.push(sub);
      }
    }
    return allSubs;
  } catch (err) {
    if (err?.name === "AbortError") throw err;
    return [];
  }
}

/**
 * Returns a single active subcategory matching categorySlug + subcategorySlug.
 */
export async function getSubcategoryBySlug(categorySlug, subcategorySlug) {
  const category = await getCategoryBySlug(categorySlug);
  if (!category) return null;

  const subcategories = category.subcategories || [];
  const subcategory =
    subcategories.find((sub) => sub.slug === subcategorySlug) || null;

  return subcategory ? { category, subcategory } : null;
}

/**
 * Returns active categories enriched with their ordered active subcategories for navigation.
 */
export async function getNavigationCategories() {
  return getCategories();
}
