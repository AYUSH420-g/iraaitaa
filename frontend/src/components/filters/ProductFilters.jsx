"use client";

import { useId } from "react";

const AVAILABILITY_OPTIONS = [
  { value: "", label: "All Availability" },
  { value: "in_stock", label: "In Stock" },
  { value: "made_to_order", label: "Made to Order" },
  { value: "out_of_stock", label: "Out of Stock" },
];

export default function ProductFilters({
  filters,
  categories = [],
  subcategories = [],
  facets = { metals: [], purities: [] },
  lockedCategory = false,
  lockedSubcategory = false,
  onChange,
  onClearAll,
  hasActiveFilters = false,
}) {
  const baseId = useId();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-border-subtle pb-3">
        <h2 className="font-serif text-lg font-normal text-ink">Filters</h2>
        {hasActiveFilters ? (
          <button
            type="button"
            onClick={onClearAll}
            className="text-xs font-medium uppercase tracking-[0.12em] text-gold-text underline underline-offset-4 hover:text-ink"
          >
            Clear All
          </button>
        ) : null}
      </div>

      {/* Category Filter */}
      {!lockedCategory && categories.length ? (
        <div>
          <label
            htmlFor={`${baseId}-category`}
            className="block text-xs font-semibold uppercase tracking-[0.14em] text-ink"
          >
            Category
          </label>
          <select
            id={`${baseId}-category`}
            value={filters.category || ""}
            onChange={(e) =>
              onChange({ category: e.target.value, subcategory: "" })
            }
            className="mt-2 h-10 w-full border border-border-strong bg-surface px-3 text-sm text-ink focus:border-ink focus:outline-none"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>
      ) : null}

      {/* Subcategory Filter */}
      {!lockedSubcategory && subcategories.length ? (
        <div>
          <label
            htmlFor={`${baseId}-subcategory`}
            className="block text-xs font-semibold uppercase tracking-[0.14em] text-ink"
          >
            Style / Subcategory
          </label>
          <select
            id={`${baseId}-subcategory`}
            value={filters.subcategory || ""}
            onChange={(e) => onChange({ subcategory: e.target.value })}
            className="mt-2 h-10 w-full border border-border-strong bg-surface px-3 text-sm text-ink focus:border-ink focus:outline-none"
          >
            <option value="">All Styles</option>
            {subcategories.map((sub) => (
              <option key={sub.id} value={sub.slug}>
                {sub.name}
              </option>
            ))}
          </select>
        </div>
      ) : null}

      {/* Price Range */}
      <div>
        <span className="block text-xs font-semibold uppercase tracking-[0.14em] text-ink">
          Price Range (INR)
        </span>
        <div className="mt-2 grid grid-cols-2 gap-2.5">
          <div>
            <label htmlFor={`${baseId}-min-price`} className="sr-only">
              Minimum price
            </label>
            <input
              id={`${baseId}-min-price`}
              type="number"
              min="0"
              step="500"
              placeholder="Min ₹"
              value={filters.minPrice}
              onChange={(e) => onChange({ minPrice: e.target.value })}
              className="h-10 w-full border border-border-strong bg-surface px-2.5 text-sm text-ink placeholder:text-muted focus:border-ink focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor={`${baseId}-max-price`} className="sr-only">
              Maximum price
            </label>
            <input
              id={`${baseId}-max-price`}
              type="number"
              min="0"
              step="500"
              placeholder="Max ₹"
              value={filters.maxPrice}
              onChange={(e) => onChange({ maxPrice: e.target.value })}
              className="h-10 w-full border border-border-strong bg-surface px-2.5 text-sm text-ink placeholder:text-muted focus:border-ink focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Metal Type */}
      {facets.metals?.length ? (
        <div>
          <label
            htmlFor={`${baseId}-metal`}
            className="block text-xs font-semibold uppercase tracking-[0.14em] text-ink"
          >
            Metal Type
          </label>
          <select
            id={`${baseId}-metal`}
            value={filters.metal || ""}
            onChange={(e) => onChange({ metal: e.target.value })}
            className="mt-2 h-10 w-full border border-border-strong bg-surface px-3 text-sm text-ink focus:border-ink focus:outline-none"
          >
            <option value="">All Metals</option>
            {facets.metals.map((metal) => (
              <option key={metal} value={metal}>
                {metal}
              </option>
            ))}
          </select>
        </div>
      ) : null}

      {/* Purity */}
      {facets.purities?.length ? (
        <div>
          <label
            htmlFor={`${baseId}-purity`}
            className="block text-xs font-semibold uppercase tracking-[0.14em] text-ink"
          >
            Purity
          </label>
          <select
            id={`${baseId}-purity`}
            value={filters.purity || ""}
            onChange={(e) => onChange({ purity: e.target.value })}
            className="mt-2 h-10 w-full border border-border-strong bg-surface px-3 text-sm text-ink focus:border-ink focus:outline-none"
          >
            <option value="">All Purities</option>
            {facets.purities.map((purity) => (
              <option key={purity} value={purity}>
                {purity}
              </option>
            ))}
          </select>
        </div>
      ) : null}

      {/* Availability */}
      <div>
        <label
          htmlFor={`${baseId}-availability`}
          className="block text-xs font-semibold uppercase tracking-[0.14em] text-ink"
        >
          Availability
        </label>
        <select
          id={`${baseId}-availability`}
          value={filters.availability || ""}
          onChange={(e) => onChange({ availability: e.target.value })}
          className="mt-2 h-10 w-full border border-border-strong bg-surface px-3 text-sm text-ink focus:border-ink focus:outline-none"
        >
          {AVAILABILITY_OPTIONS.map((opt) => (
            <option key={opt.label} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
