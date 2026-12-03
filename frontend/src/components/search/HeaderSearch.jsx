"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, X, ArrowRight, Loader2 } from "lucide-react";
import { siteConfig } from "@/config/site";
import { ROUTES } from "@/config/routes";
import { searchProducts } from "@/services/searchService";
import { useDebounce } from "@/hooks/useDebounce";
import { formatPriceINR } from "@/utils/formatPrice";
import { sanitizeTextInput } from "@/utils/sanitize";

const PLACEHOLDER_TERMS = [
  'Search "Rings"',
  'Search "Pearl Earrings"',
  'Search "18K Necklaces"',
  'Search "Tennis Bracelets"',
  'Search "Bridal Sets"',
];

const searchCache = new Map();

function setBoundedCache(key, value) {
  if (searchCache.has(key)) {
    searchCache.delete(key);
  }
  searchCache.set(key, value);
  if (searchCache.size > siteConfig.search.cacheLimit) {
    const oldestKey = searchCache.keys().next().value;
    searchCache.delete(oldestKey);
  }
}

export default function HeaderSearch({ className = "", onNavigate }) {
  const router = useRouter();
  const listboxId = useId();
  const containerRef = useRef(null);
  const inputRef = useRef(null);
  const abortControllerRef = useRef(null);
  const requestIdRef = useRef(0);

  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [total, setTotal] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [activeIndex, setActiveIndex] = useState(-1);
  const [placeholderIdx, setPlaceholderIdx] = useState(0);

  const debouncedQuery = useDebounce(
    sanitizeTextInput(query),
    siteConfig.search.debounceMs
  );

  // Subtle rotating search placeholder like giva.co
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mediaQuery.matches) return undefined;

    const interval = setInterval(() => {
      setPlaceholderIdx((prev) => (prev + 1) % PLACEHOLDER_TERMS.length);
    }, 3200);
    return () => clearInterval(interval);
  }, []);

  // Close suggestions when clicking outside
  useEffect(() => {
    function handleOutsideClick(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
        setActiveIndex(-1);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  // Perform debounced live search with AbortController, stale check, and bounded cache
  useEffect(() => {
    const normalized = debouncedQuery.toLowerCase();

    if (normalized.length < siteConfig.search.minChars) {
      return undefined;
    }

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;
    const currentRequestId = ++requestIdRef.current;

    const task = searchCache.has(normalized)
      ? Promise.resolve(searchCache.get(normalized))
      : (() => {
          setIsLoading(true);
          setError("");
          return searchProducts({
            query: debouncedQuery,
            limit: siteConfig.search.maxSuggestions,
            signal: controller.signal,
          }).then((data) => {
            const payload = {
              items: data.items || [],
              total: data.total || 0,
            };
            setBoundedCache(normalized, payload);
            return payload;
          });
        })();

    task
      .then((payload) => {
        if (controller.signal.aborted || currentRequestId !== requestIdRef.current) {
          return;
        }
        setResults(payload.items);
        setTotal(payload.total);
        setError("");
        setActiveIndex(-1);
        setIsLoading(false);
      })
      .catch((err) => {
        if (err?.name === "AbortError") return;
        if (currentRequestId !== requestIdRef.current) return;
        setError("Unable to load suggestions right now.");
        setIsLoading(false);
      });

    return () => {
      controller.abort();
    };
  }, [debouncedQuery]);

  const trimmedQuery = sanitizeTextInput(query);
  const canShowSuggestions =
    isOpen && trimmedQuery.length >= siteConfig.search.minChars;

  function navigateToSearchPage(searchTerm) {
    const clean = sanitizeTextInput(searchTerm);
    if (!clean) return;
    setIsOpen(false);
    setActiveIndex(-1);
    onNavigate?.();
    router.push(`${ROUTES.SEARCH}?q=${encodeURIComponent(clean)}`);
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (activeIndex >= 0 && results[activeIndex]) {
      setIsOpen(false);
      onNavigate?.();
      router.push(ROUTES.PRODUCT_DETAIL(results[activeIndex].slug));
      return;
    }
    navigateToSearchPage(query);
  }

  function handleKeyDown(event) {
    if (!canShowSuggestions) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((prev) =>
        results.length === 0 ? -1 : (prev + 1) % results.length
      );
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((prev) =>
        results.length === 0 ? -1 : prev <= 0 ? results.length - 1 : prev - 1
      );
    } else if (event.key === "Escape") {
      event.preventDefault();
      setIsOpen(false);
      setActiveIndex(-1);
    }
  }

  function handleClear() {
    setQuery("");
    setResults([]);
    setTotal(0);
    setError("");
    setActiveIndex(-1);
    inputRef.current?.focus();
  }

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      <form onSubmit={handleSubmit} role="search" aria-label="Search jewellery">
        <label htmlFor={`${listboxId}-input`} className="sr-only">
          Search fine jewellery by name, category, or SKU
        </label>
        <div className="relative flex items-center rounded-full border border-border-strong bg-surface transition-colors focus-within:border-ink lg:rounded-none">
          <input
            ref={inputRef}
            id={`${listboxId}-input`}
            type="search"
            value={query}
            onChange={(e) => {
              const nextValue = e.target.value;
              setQuery(nextValue);
              setIsOpen(true);
              if (sanitizeTextInput(nextValue).length < siteConfig.search.minChars) {
                abortControllerRef.current?.abort();
                setResults([]);
                setTotal(0);
                setError("");
                setIsLoading(false);
              }
            }}
            onFocus={() => setIsOpen(true)}
            onKeyDown={handleKeyDown}
            placeholder={PLACEHOLDER_TERMS[placeholderIdx]}
            autoComplete="off"
            role="combobox"
            aria-expanded={canShowSuggestions}
            aria-controls={listboxId}
            aria-autocomplete="list"
            aria-activedescendant={
              activeIndex >= 0 && results[activeIndex]
                ? `${listboxId}-option-${results[activeIndex].id}`
                : undefined
            }
            className="h-10 w-full bg-transparent pl-3.5 pr-16 text-sm text-ink placeholder:text-muted focus:outline-none [&::-webkit-search-cancel-button]:hidden"
          />

          {query ? (
            <button
              type="button"
              onClick={handleClear}
              aria-label="Clear search"
              className="absolute right-9 flex h-8 w-8 items-center justify-center text-muted hover:text-ink"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : null}

          <button
            type="submit"
            aria-label="Submit search"
            className="flex h-10 w-10 shrink-0 items-center justify-center border-l border-border-subtle text-ink transition-colors hover:bg-bg-secondary"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Search className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </form>

      <div aria-live="polite" className="sr-only">
        {canShowSuggestions && !isLoading
          ? `${total} ${total === 1 ? "result" : "results"} found for ${trimmedQuery}`
          : ""}
      </div>

      {canShowSuggestions ? (
        <div
          id={listboxId}
          role="listbox"
          aria-label="Product search suggestions"
          className="absolute top-full right-0 left-0 z-50 mt-1 border border-border-strong bg-surface shadow-sm"
        >
          {isLoading ? (
            <div className="px-4 py-6 text-center text-xs tracking-wide text-muted">
              Searching collection...
            </div>
          ) : error ? (
            <div className="px-4 py-5 text-center text-xs text-error">
              {error}
            </div>
          ) : results.length === 0 ? (
            <div className="px-4 py-6 text-center">
              <p className="text-sm text-ink">
                No pieces found for &ldquo;{trimmedQuery}&rdquo;
              </p>
              <p className="mt-1 text-xs text-muted">
                Try searching for rings, earrings, 18K gold, silver, or SKU.
              </p>
            </div>
          ) : (
            <div>
              <ul className="divide-y divide-border-subtle">
                {results.map((product, index) => {
                  const isActive = index === activeIndex;
                  const primaryImage = product.images?.[0];
                  return (
                    <li
                      key={product.id}
                      id={`${listboxId}-option-${product.id}`}
                      role="option"
                      aria-selected={isActive}
                    >
                      <Link
                        href={ROUTES.PRODUCT_DETAIL(product.slug)}
                        onClick={() => {
                          setIsOpen(false);
                          onNavigate?.();
                        }}
                        className={`flex items-center gap-3.5 px-3.5 py-2.5 transition-colors ${
                          isActive ? "bg-bg-secondary" : "hover:bg-bg-primary"
                        }`}
                      >
                        <div className="relative h-14 w-12 shrink-0 overflow-hidden bg-bg-secondary">
                          {primaryImage ? (
                            <Image
                              src={primaryImage.url}
                              alt={primaryImage.alt || product.name}
                              fill
                              sizes="48px"
                              unoptimized={primaryImage.url?.startsWith("/uploads/")}
                              className="object-cover"
                            />
                          ) : null}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-ink">
                            {product.name}
                          </p>
                          <p className="mt-0.5 truncate text-xs text-muted">
                            {product.category?.name} · {product.sku}
                          </p>
                        </div>
                        <p className="shrink-0 text-sm font-medium text-ink">
                          {formatPriceINR(product.price)}
                        </p>
                      </Link>
                    </li>
                  );
                })}
              </ul>
              <Link
                href={`${ROUTES.SEARCH}?q=${encodeURIComponent(trimmedQuery)}`}
                onClick={() => {
                  setIsOpen(false);
                  onNavigate?.();
                }}
                className="flex items-center justify-between border-t border-border-subtle bg-bg-primary px-4 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-ink transition-colors hover:bg-bg-secondary"
              >
                <span>View all {total} results</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
