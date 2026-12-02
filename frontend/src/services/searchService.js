import { siteConfig } from "@/config/site";
import { API_ENDPOINTS } from "@/config/routes";
import { apiRequest } from "@/services/apiClient";

/**
 * Searches active products by name, category, subcategory, and SKU via the Express backend.
 */
export async function searchProducts({
  query,
  limit = siteConfig.search.maxSuggestions,
  signal,
} = {}) {
  const trimmed = typeof query === "string" ? query.trim() : "";

  if (!trimmed) {
    return { items: [], total: 0, query: "" };
  }

  const payload = await apiRequest(API_ENDPOINTS.SEARCH, {
    signal,
    params: { q: trimmed, limit },
  });

  return payload?.data || { items: [], total: 0, query: trimmed };
}
