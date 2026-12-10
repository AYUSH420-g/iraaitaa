"use client";

import { useEffect, useSyncExternalStore } from "react";
import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import ProductCard from "@/components/products/ProductCard";

const STORAGE_KEY = "iraaitaa_recently_viewed";
const UPDATE_EVENT = "iraaitaa-recent-updated";
const MAX_RECENT = 6;
const EMPTY_LIST = [];

let cachedRaw = null;
let cachedParsed = EMPTY_LIST;

function subscribeRecent(callback) {
  window.addEventListener(UPDATE_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(UPDATE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

function getRecentSnapshot() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedParsed;
    cachedRaw = raw;
    const parsed = raw ? JSON.parse(raw) : [];
    cachedParsed = Array.isArray(parsed) ? parsed : EMPTY_LIST;
    return cachedParsed;
  } catch {
    return EMPTY_LIST;
  }
}

export default function RecentlyViewed({ currentProduct }) {
  const storedItems = useSyncExternalStore(
    subscribeRecent,
    getRecentSnapshot,
    () => EMPTY_LIST
  );

  useEffect(() => {
    if (!currentProduct?.id) return;

    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      const validList = Array.isArray(parsed) ? parsed : [];
      const others = validList.filter((item) => item.id !== currentProduct.id);

      const compactEntry = {
        id: currentProduct.id,
        name: currentProduct.name,
        slug: currentProduct.slug,
        price: currentProduct.price,
        originalPrice: currentProduct.originalPrice,
        images: currentProduct.images?.slice(0, 2) || [],
        availability: currentProduct.availability,
        stockQuantity: currentProduct.stockQuantity ?? null,
        isNewArrival: currentProduct.isNewArrival,
        isBestSeller: Boolean(currentProduct.isBestSeller),
        isTopRated: Boolean(currentProduct.isTopRated),
        isTrending: Boolean(currentProduct.isTrending),
        customTags: Array.isArray(currentProduct.customTags)
          ? currentProduct.customTags
          : [],
        category: currentProduct.category,
      };

      const nextList = [compactEntry, ...others].slice(0, MAX_RECENT);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextList));
      window.dispatchEvent(new Event(UPDATE_EVENT));
    } catch {
      // Ignore localStorage failures cleanly
    }
  }, [currentProduct]);

  const recentItems = storedItems
    .filter((item) => item.id !== currentProduct?.id)
    .slice(0, 4);

  if (!recentItems.length) return null;

  return (
    <section
      className="border-t border-border-subtle bg-bg-primary py-14 sm:py-16"
      aria-labelledby="recently-viewed-heading"
    >
      <Container>
        <SectionHeading
          align="left"
          eyebrow="Continue Exploring"
          title="Recently Viewed Pieces"
        />
        <div
          id="recently-viewed-heading"
          className="mt-8 grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-4"
        >
          {recentItems.map((item) => (
            <ProductCard key={item.id} product={item} />
          ))}
        </div>
      </Container>
    </section>
  );
}
