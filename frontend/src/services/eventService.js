import { API_ENDPOINTS } from "@/config/routes";
import { apiRequest } from "@/services/apiClient";

/**
 * Fetches active upcoming events from the Express backend.
 */
export async function getUpcomingEvents({ signal } = {}) {
  const payload = await apiRequest(API_ENDPOINTS.EVENTS, { signal });
  return Array.isArray(payload?.data) ? payload.data : [];
}

/**
 * Safe wrapper for Server Components so unreachable backend during build doesn't crash.
 */
export async function getUpcomingEventsSafe() {
  try {
    return await getUpcomingEvents();
  } catch {
    return [];
  }
}

/**
 * Fetches active past event location galleries from the Express backend.
 */
export async function getPastEvents({ signal } = {}) {
  const payload = await apiRequest(API_ENDPOINTS.PAST_EVENTS, { signal });
  return Array.isArray(payload?.data) ? payload.data : [];
}

/**
 * Safe wrapper for Server Components so unreachable backend during build doesn't crash.
 */
export async function getPastEventsSafe() {
  try {
    return await getPastEvents();
  } catch {
    return [];
  }
}
