import { cache } from "react";
import { siteConfig } from "@/config/site";
import { API_ENDPOINTS } from "@/config/routes";
import { apiRequest } from "@/services/apiClient";

const EMPTY_PRODUCTS_RESPONSE = {
  items: [],
  pagination: {
    page: 1,
    limit: siteConfig.pagination.pageSize,
    total: 0,
    totalPages: 1,
    hasMore: false,
  },
  facets: {
    metals: [],
    purities: [],
    availabilities: ["in_stock", "made_to_order", "out_of_stock"],
  },
};

/**
 * Fetches paginated, filtered, and sorted active products from the Express backend.
 */
export async function getProducts(options = {}) {
  const {
    category,
    subcategory,
    minPrice,
    maxPrice,
    metal,
    purity,
    availability,
    isFeatured,
    isNewArrival,
    isBestSeller,
    isTopRated,
    isTrending,
    query,
    sort = "featured",
    page = 1,
    limit = siteConfig.pagination.pageSize,
    excludeId,
    signal,
  } = options;

  const payload = await apiRequest(API_ENDPOINTS.PRODUCTS, {
    signal,
    params: {
      category,
      subcategory,
      minPrice,
      maxPrice,
      metal,
      purity,
      availability,
      isFeatured,
      isNewArrival,
      isBestSeller,
      isTopRated,
      isTrending,
      q: query,
      sort,
      page,
      limit,
      excludeId,
    },
  });

  return payload?.data || EMPTY_PRODUCTS_RESPONSE;
}

/**
 * Safe wrapper for Server Components so unreachable backend during build/fallback doesn't crash prerendering.
 */
export async function getProductsSafe(options = {}) {
  try {
    return await getProducts(options);
  } catch (err) {
    if (err?.name === "AbortError") throw err;
    return EMPTY_PRODUCTS_RESPONSE;
  }
}

const fetchProductBySlugCached = cache(async (slug) => {
  const payload = await apiRequest(API_ENDPOINTS.PRODUCT_BY_SLUG(slug));
  return payload?.data || null;
});

/**
 * Fetches a single active product by slug, or returns null when not found.
 */
export async function getProductBySlug(slug, { signal } = {}) {
  if (!slug) return null;

  try {
    if (!signal) {
      return await fetchProductBySlugCached(slug);
    }
    const payload = await apiRequest(API_ENDPOINTS.PRODUCT_BY_SLUG(slug), {
      signal,
    });
    return payload?.data || null;
  } catch (err) {
    if (err?.status === 404) return null;
    if (err?.name === "AbortError") throw err;
    return null;
  }
}

/**
 * Fetches featured products up to the requested limit.
 */
export async function getFeaturedProducts(limit = 8) {
  const result = await getProductsSafe({
    isFeatured: true,
    sort: "featured",
    limit,
  });
  return result.items;
}

/**
 * Fetches related active products from the same category excluding the current product.
 */
export async function getRelatedProducts(productId, categoryId, limit = 4) {
  try {
    const sameCategoryRes = await getProducts({
      category: categoryId,
      excludeId: productId,
      limit,
      sort: "featured",
    });

    if (sameCategoryRes.items.length >= limit) {
      return sameCategoryRes.items.slice(0, limit);
    }

    const extrasRes = await getProducts({
      isFeatured: true,
      excludeId: productId,
      limit: limit + 4,
      sort: "featured",
    });

    const seen = new Set(sameCategoryRes.items.map((p) => p.id));
    const combined = [
      ...sameCategoryRes.items,
      ...extrasRes.items.filter((p) => !seen.has(p.id)),
    ];

    return combined.slice(0, limit);
  } catch {
    return [];
  }
}

/**
 * Returns active product slugs, timestamps, and images for sitemap generation.
 */
export async function getAllActiveProductsMeta() {
  try {
    const firstPage = await getProducts({ limit: 500, page: 1, sort: "newest" });
    const items = [...(firstPage.items || [])];
    const totalPages = firstPage.pagination?.totalPages || 1;

    for (let page = 2; page <= totalPages; page += 1) {
      const nextPage = await getProducts({ limit: 500, page, sort: "newest" });
      if (nextPage.items?.length) {
        items.push(...nextPage.items);
      }
    }

    return items.map((p) => ({
      slug: p.slug,
      updatedAt: p.updatedAt,
      images: (p.images || []).map((img) => img.url).filter(Boolean),
    }));
  } catch {
    return [];
  }
}
