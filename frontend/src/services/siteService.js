import { cache } from "react";
import { siteConfig } from "@/config/site";
import { API_ENDPOINTS } from "@/config/routes";
import { normalizeHeroImages } from "@/config/heroDefaults";
import { apiRequest } from "@/services/apiClient";
import {
  brandBenefitsData,
  featuredCollectionsData,
  galleryFeedData,
  occasionsData,
  priceEditsData,
} from "@/data/collections";

const fetchRemoteSiteSettings = cache(async () => {
  return apiRequest(API_ENDPOINTS.SITE_SETTINGS);
});

/**
 * Returns live backend site status merged with storefront configuration and editorial blocks.
 */
export async function getSiteSettings({ signal } = {}) {
  let remoteStatus = {
    isSiteOnline: true,
    maintenanceMessage: "",
    heroImages: normalizeHeroImages(),
    welcomePopup: { isEnabled: false, imageUrl: "" },
  };

  try {
    const payload = signal
      ? await apiRequest(API_ENDPOINTS.SITE_SETTINGS, { signal })
      : await fetchRemoteSiteSettings();
    if (payload?.data) {
      remoteStatus = {
        ...payload.data,
        heroImages: normalizeHeroImages(payload.data.heroImages),
      };
    }
  } catch {
    // Fall back gracefully if backend is unreachable during static build
  }

  return {
    brand: siteConfig.brand,
    contact: siteConfig.contact,
    social: siteConfig.social,
    announcements: siteConfig.announcements,
    featuredCollections: featuredCollectionsData,
    occasions: occasionsData,
    priceEdits: priceEditsData,
    benefits: brandBenefitsData,
    gallery: galleryFeedData,
    heroImages: remoteStatus.heroImages,
    welcomePopup: remoteStatus.welcomePopup || { isEnabled: false, imageUrl: "" },
    siteStatus: remoteStatus,
  };
}
