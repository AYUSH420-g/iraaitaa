"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { SlidersHorizontal, X, RefreshCw } from "lucide-react";
import ProductCard from "@/components/products/ProductCard";
import Button from "@/components/ui/Button";
import Skeleton from "@/components/ui/Skeleton";

const ProductFilters = dynamic(
  () => import("@/components/filters/ProductFilters"),
  {
    loading: () => (
      <div className="space-y-4">
        <Skeleton className="h-44 w-full" />
        <Skeleton className="h-36 w-full" />
      </div>
    ),
  }
);
import { getProducts } from "@/services/productService";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import { siteConfig } from "@/config/site";

const SORT_OPTIONS = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest Arrivals" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
];

export default function ProductCatalogClient({
  initialData,
  categories = [],
  subcategories = [],
  initialFilters = {},
  lockedCategory = false,
  lockedSubcategory = false,
}) {
  const router = useRouter();
  const pathname = usePathname();
  const abortRef = useRef(null);
  const requestCounterRef = useRef(0);

  const [filters, setFilters] = useState({
    category: initialFilters.category || "",
    subcategory: initialFilters.subcategory || "",
    minPrice: initialFilters.minPrice || "",
    maxPrice: initialFilters.maxPrice || "",
    metal: initialFilters.metal || "",
    purity: initialFilters.purity || "",
    availability: initialFilters.availability || "",
    sort: initialFilters.sort || "featured",
    query: initialFilters.query || "",
  });

  const [items, setItems] = useState(initialData.items || []);
  const [pagination, setPagination] = useState(
    initialData.pagination || {
      page: 1,
      limit: siteConfig.pagination.pageSize,
      total: 0,
      totalPages: 1,
      hasMore: false,
    }
  );
  const [facets, setFacets] = useState(
    initialData.facets || { metals: [], purities: [] }
  );
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const visibleSubcategories = lockedCategory
    ? subcategories
    : filters.category
    ? subcategories.filter((sub) => {
        const matchedCat = categories.find((c) => c.slug === filters.category);
        return matchedCat ? sub.categoryId === matchedCat.id : true;
      })
    : subcategories;

  // Sync URL query params when filters or sorting change
  function syncUrl(nextFilters) {
    const params = new URLSearchParams();
    if (!lockedCategory && nextFilters.category) {
      params.set("category", nextFilters.category);
    }
    if (!lockedSubcategory && nextFilters.subcategory) {
      params.set("subcategory", nextFilters.subcategory);
    }
    if (nextFilters.minPrice) params.set("minPrice", nextFilters.minPrice);
    if (nextFilters.maxPrice) params.set("maxPrice", nextFilters.maxPrice);
    if (nextFilters.metal) params.set("metal", nextFilters.metal);
    if (nextFilters.purity) params.set("purity", nextFilters.purity);
    if (nextFilters.availability) {
      params.set("availability", nextFilters.availability);
    }
    if (nextFilters.query) params.set("q", nextFilters.query);
    if (nextFilters.sort && nextFilters.sort !== "featured") {
      params.set("sort", nextFilters.sort);
    }

    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  async function fetchFilteredPage(nextFilters, targetPage = 1, append = false) {
    if (abortRef.current) {
      abortRef.current.abort();
    }
    const controller = new AbortController();
    abortRef.current = controller;
    const reqId = ++requestCounterRef.current;

    if (append) {
      setIsLoadingMore(true);
    } else {
      setIsLoading(true);
    }
    setError("");

    try {
      const parsedMin = nextFilters.minPrice
        ? Number(nextFilters.minPrice)
        : undefined;
      const parsedMax = nextFilters.maxPrice
        ? Number(nextFilters.maxPrice)
        : undefined;

      const data = await getProducts({
        category: nextFilters.category || undefined,
        subcategory: nextFilters.subcategory || undefined,
        minPrice: Number.isFinite(parsedMin) ? parsedMin : undefined,
        maxPrice: Number.isFinite(parsedMax) ? parsedMax : undefined,
        metal: nextFilters.metal || undefined,
        purity: nextFilters.purity || undefined,
        availability: nextFilters.availability || undefined,
        query: nextFilters.query || undefined,
        sort: nextFilters.sort || "featured",
        page: targetPage,
        limit: siteConfig.pagination.pageSize,
        signal: controller.signal,
      });

      if (reqId !== requestCounterRef.current) return;

      if (append) {
        setItems((prev) => {
          const seen = new Set(prev.map((p) => p.id));
          const uniqueNext = (data.items || []).filter((p) => !seen.has(p.id));
          return [...prev, ...uniqueNext];
        });
      } else {
        setItems(data.items || []);
      }

      setPagination(data.pagination);
      if (data.facets) {
        setFacets(data.facets);
      }
    } catch (err) {
      if (err?.name === "AbortError") return;
      if (reqId !== requestCounterRef.current) return;
      setError("Unable to load jewellery pieces. Please try again.");
    } finally {
      if (reqId === requestCounterRef.current) {
        setIsLoading(false);
        setIsLoadingMore(false);
      }
    }
  }

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  function updateFilters(patch) {
    const nextFilters = { ...filters, ...patch };
    setFilters(nextFilters);
    syncUrl(nextFilters);
    fetchFilteredPage(nextFilters, 1, false);
  }

  function handleClearAll() {
    const resetFilters = {
      category: lockedCategory ? filters.category : "",
      subcategory: lockedSubcategory ? filters.subcategory : "",
      minPrice: "",
      maxPrice: "",
      metal: "",
      purity: "",
      availability: "",
      sort: "featured",
      query: filters.query || "",
    };
    setFilters(resetFilters);
    syncUrl(resetFilters);
    fetchFilteredPage(resetFilters, 1, false);
  }

  function handleLoadMore() {
    if (isLoading || isLoadingMore || !pagination.hasMore) return;
    fetchFilteredPage(filters, pagination.page + 1, true);
  }

  const sentinelRef = useInfiniteScroll({
    hasMore: pagination.hasMore,
    isLoading: isLoading || isLoadingMore,
    onLoadMore: handleLoadMore,
  });

  // Active filter chips (pure data descriptors; updateFilters called in event handler)
  const activeChips = [];
  if (!lockedCategory && filters.category) {
    const label =
      categories.find((c) => c.slug === filters.category)?.name ||
      filters.category;
    activeChips.push({
      key: "category",
      label: `Category: ${label}`,
      patch: { category: "", subcategory: "" },
    });
  }
  if (!lockedSubcategory && filters.subcategory) {
    const label =
      subcategories.find((s) => s.slug === filters.subcategory)?.name ||
      filters.subcategory;
    activeChips.push({
      key: "subcategory",
      label: `Style: ${label}`,
      patch: { subcategory: "" },
    });
  }
  if (filters.minPrice) {
    activeChips.push({
      key: "minPrice",
      label: `Min ₹${filters.minPrice}`,
      patch: { minPrice: "" },
    });
  }
  if (filters.maxPrice) {
    activeChips.push({
      key: "maxPrice",
      label: `Max ₹${filters.maxPrice}`,
      patch: { maxPrice: "" },
    });
  }
  if (filters.metal) {
    activeChips.push({
      key: "metal",
      label: filters.metal,
      patch: { metal: "" },
    });
  }
  if (filters.purity) {
    activeChips.push({
      key: "purity",
      label: `Purity: ${filters.purity}`,
      patch: { purity: "" },
    });
  }
  if (filters.availability) {
    activeChips.push({
      key: "availability",
      label: filters.availability.replace(/_/g, " "),
      patch: { availability: "" },
    });
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      {/* Desktop Sidebar */}
      <aside
        aria-label="Filter jewellery"
        className="hidden lg:col-span-3 lg:block"
      >
        <div className="sticky top-32 border border-border-subtle bg-surface p-6">
          <ProductFilters
            filters={filters}
            categories={categories}
            subcategories={visibleSubcategories}
            facets={facets}
            lockedCategory={lockedCategory}
            lockedSubcategory={lockedSubcategory}
            onChange={updateFilters}
            onClearAll={handleClearAll}
            hasActiveFilters={activeChips.length > 0}
          />
        </div>
      </aside>

      {/* Main Listing Column */}
      <div className="lg:col-span-9">
        {/* Top Toolbar: Result count, Mobile Filter trigger, Sort dropdown */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border-subtle pb-4">
          <p className="text-sm text-muted" aria-live="polite">
            Showing <span className="font-medium text-ink">{items.length}</span>{" "}
            of <span className="font-medium text-ink">{pagination.total}</span>{" "}
            {pagination.total === 1 ? "piece" : "pieces"}
          </p>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              className="inline-flex h-10 items-center gap-2 border border-border-strong bg-surface px-3.5 text-xs font-medium uppercase tracking-[0.12em] text-ink lg:hidden"
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              Filters
              {activeChips.length > 0 ? ` (${activeChips.length})` : ""}
            </button>

            <div className="flex items-center gap-2">
              <label
                htmlFor="catalog-sort-select"
                className="hidden text-xs font-medium uppercase tracking-[0.12em] text-muted sm:inline"
              >
                Sort:
              </label>
              <select
                id="catalog-sort-select"
                value={filters.sort}
                onChange={(e) => updateFilters({ sort: e.target.value })}
                className="min-h-10 border border-border-strong bg-surface px-3 py-2 text-xs font-medium uppercase tracking-[0.08em] text-ink focus:border-ink focus:outline-none"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Active Filter Chips */}
        {activeChips.length > 0 ? (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {activeChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={() => updateFilters(chip.patch)}
                className="inline-flex items-center gap-1.5 border border-border-strong bg-bg-secondary px-3 py-1 text-xs text-ink transition-colors hover:border-ink"
              >
                <span>{chip.label}</span>
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ))}
            <button
              type="button"
              onClick={handleClearAll}
              className="ml-1 text-xs font-medium uppercase tracking-[0.12em] text-gold-text underline underline-offset-4 hover:text-ink"
            >
              Clear all
            </button>
          </div>
        ) : null}

        {/* Error & Retry State */}
        {error ? (
          <div className="mt-8 border border-border-subtle bg-surface p-8 text-center">
            <p className="text-sm text-error">{error}</p>
            <Button
              onClick={() => fetchFilteredPage(filters, 1, false)}
              variant="secondary"
              size="sm"
              className="mt-4"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Retry
            </Button>
          </div>
        ) : null}

        {/* Product Grid */}
        {isLoading ? (
          <div className="mt-6 grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="border border-border-subtle bg-surface p-3"
              >
                <Skeleton className="aspect-[3/4] w-full" />
                <Skeleton className="mt-3 h-4 w-20" />
                <Skeleton className="mt-2 h-4 w-full" />
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="mt-8 border border-border-subtle bg-surface px-6 py-14 text-center">
            <h3 className="font-serif text-2xl text-ink">
              No matching pieces found
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted">
              Try adjusting your price range, metal selection, or clearing active
              filters to see more handcrafted jewellery.
            </p>
            {activeChips.length > 0 ? (
              <Button
                onClick={handleClearAll}
                variant="primary"
                size="sm"
                className="mt-6"
              >
                Clear All Filters
              </Button>
            ) : null}
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-3">
            {items.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        {/* Loading More Skeletons */}
        {isLoadingMore ? (
          <div className="mt-5 grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-3">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="border border-border-subtle bg-surface p-3"
              >
                <Skeleton className="aspect-[3/4] w-full" />
                <Skeleton className="mt-3 h-4 w-24" />
              </div>
            ))}
          </div>
        ) : null}

        {/* Infinite Scroll Sentinel & Accessible Load More + Crawlable Pagination */}
        <div ref={sentinelRef} className="mt-10 flex flex-col items-center gap-4">
          {pagination.hasMore ? (
            <Button
              onClick={handleLoadMore}
              disabled={isLoadingMore}
              variant="secondary"
              size="md"
            >
              {isLoadingMore ? "Loading More Pieces..." : "Load More Jewellery"}
            </Button>
          ) : items.length > 0 ? (
            <p className="text-xs uppercase tracking-[0.16em] text-muted">
              Showing all {pagination.total} pieces
            </p>
          ) : null}

          {pagination.totalPages > 1 ? (
            <nav
              aria-label="Catalog pages"
              className="flex flex-wrap items-center justify-center gap-2 pt-2"
            >
              {Array.from({ length: pagination.totalPages }).map((_, idx) => {
                const pageNum = idx + 1;
                const isCurrent = pageNum === pagination.page;
                return (
                  <Link
                    key={pageNum}
                    href={`${pathname}?page=${pageNum}`}
                    aria-current={isCurrent ? "page" : undefined}
                    className={`flex h-9 min-w-9 items-center justify-center border px-3 text-xs font-medium ${
                      isCurrent
                        ? "border-ink bg-ink text-bg-primary"
                        : "border-border-subtle bg-surface text-ink hover:border-ink"
                    }`}
                  >
                    {pageNum}
                  </Link>
                );
              })}
            </nav>
          ) : null}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileDrawerOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Filter jewellery"
          className="fixed inset-0 z-50 flex lg:hidden"
        >
          <div
            className="fixed inset-0 bg-ink/40"
            aria-hidden="true"
            onClick={() => setMobileDrawerOpen(false)}
          />
          <div className="relative z-10 ml-auto flex h-full w-full max-w-xs flex-col bg-surface p-6 overflow-y-auto">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
                Refine Selection
              </span>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                aria-label="Close filters"
                className="flex h-9 w-9 items-center justify-center text-ink hover:bg-bg-secondary"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <ProductFilters
              filters={filters}
              categories={categories}
              subcategories={visibleSubcategories}
              facets={facets}
              lockedCategory={lockedCategory}
              lockedSubcategory={lockedSubcategory}
              onChange={updateFilters}
              onClearAll={handleClearAll}
              hasActiveFilters={activeChips.length > 0}
            />

            <div className="mt-8 pt-4 border-t border-border-subtle">
              <Button
                onClick={() => setMobileDrawerOpen(false)}
                variant="primary"
                className="w-full"
              >
                Show {pagination.total} Pieces
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
