"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, ShoppingBag } from "lucide-react";
import ProductImage from "@/components/products/ProductImage";
import { useCart } from "@/context/CartContext";
import { ROUTES } from "@/config/routes";
import {
  calculateDiscountPercentage,
  formatPriceINR,
} from "@/utils/formatPrice";

export default function ProductCard({ product, priority = false }) {
  const { addItem } = useCart();
  const [justAdded, setJustAdded] = useState(false);

  const primaryImage = product.images?.[0];
  const secondaryImage = product.images?.[1];
  const hasDiscount =
    typeof product.originalPrice === "number" &&
    product.originalPrice > product.price;
  const discountAmount = hasDiscount
    ? product.originalPrice - product.price
    : 0;
  const discountPct = calculateDiscountPercentage(
    product.price,
    product.originalPrice
  );
  const isOutOfStock = product.availability === "out_of_stock";
  const rawStockQty = Number(product.stockQuantity);
  const lowStockCount =
    product.availability === "in_stock" &&
    Number.isInteger(rawStockQty) &&
    rawStockQty >= 1 &&
    rawStockQty <= 10
      ? rawStockQty
      : null;
  const detailHref = ROUTES.PRODUCT_DETAIL(product.slug);

  const customTagBadges = Array.isArray(product.customTags)
    ? product.customTags
        .filter((tag) => typeof tag === "string" && tag.trim())
        .map((tag) => ({
          label: tag.trim(),
          tone: "bg-ink font-medium text-bg-primary",
        }))
    : [];

  const cardBadges = [
    product.isNewArrival
      ? { label: "New", tone: "bg-ink font-medium text-bg-primary" }
      : null,
    product.isBestSeller
      ? { label: "Best Seller", tone: "bg-ink font-medium text-bg-primary" }
      : null,
    product.isTopRated
      ? { label: "Top Rated", tone: "bg-gold font-semibold text-ink" }
      : null,
    product.isTrending
      ? { label: "Trending", tone: "bg-ink font-medium text-bg-primary" }
      : null,
    ...customTagBadges,
    discountPct > 0
      ? { label: `${discountPct}% Off`, tone: "bg-gold font-semibold text-ink" }
      : null,
  ].filter(Boolean);

  function handleAddToCart() {
    if (isOutOfStock) return;
    addItem(product, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1500);
  }

  return (
    <article className="group flex h-full flex-col border border-border-subtle bg-surface transition-colors duration-200 hover:border-border-strong">
      <Link
        href={detailHref}
        className="relative block aspect-[2/3] w-full overflow-hidden bg-bg-secondary"
      >
        <ProductImage
          src={primaryImage?.url}
          alt={primaryImage?.alt || product.name}
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          priority={priority}
          className={`transition-all duration-500 ${
            secondaryImage
              ? "group-hover:opacity-0"
              : "group-hover:scale-[1.03]"
          }`}
        />

        {secondaryImage ? (
          <ProductImage
            src={secondaryImage.url}
            alt={secondaryImage.alt || `${product.name} alternate view`}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="opacity-0 transition-all duration-500 group-hover:scale-[1.03] group-hover:opacity-100"
          />
        ) : null}

        {/* Top-left clean ribbon badges */}
        {cardBadges.length > 0 ? (
          <div className="pointer-events-none absolute top-2 left-2 flex max-w-[calc(100%-1rem)] flex-col items-start gap-1 sm:top-2.5 sm:left-2.5 sm:gap-1.5">
            {cardBadges.map((badge) => (
              <span
                key={badge.label}
                className={`max-w-full truncate px-1.5 py-0.5 text-[9px] uppercase tracking-[0.1em] sm:px-2 sm:text-[10px] sm:tracking-[0.12em] ${badge.tone}`}
              >
                {badge.label}
              </span>
            ))}
          </div>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col justify-between p-2.5 sm:p-4">
        <div>
          <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 sm:gap-x-2">
            <span className="text-sm font-semibold text-ink sm:text-base">
              {formatPriceINR(product.price)}
            </span>
            {hasDiscount ? (
              <>
                <span className="text-[11px] text-muted line-through sm:text-xs">
                  {formatPriceINR(product.originalPrice)}
                </span>
                <span className="text-[11px] font-medium text-ink sm:text-xs">
                  Save {formatPriceINR(discountAmount)}
                </span>
                {discountPct > 0 ? (
                  <span className="text-[11px] font-semibold text-green-700 sm:text-xs">
                    ({discountPct}% off)
                  </span>
                ) : null}
              </>
            ) : null}
          </div>

          <h3 className="mt-1.5 font-serif text-[13px] leading-snug font-normal text-ink sm:text-base">
            <Link
              href={detailHref}
              className="line-clamp-2 transition-colors hover:text-gold-text"
            >
              {product.name}
            </Link>
          </h3>

          {lowStockCount !== null ? (
            <p className="mt-1.5 text-[11px] font-medium text-error sm:text-xs">
              Hurry, only {lowStockCount} left!
            </p>
          ) : null}
        </div>

        <button
          type="button"
          onClick={handleAddToCart}
          disabled={isOutOfStock}
          className={`mt-3 flex min-h-9 w-full items-center justify-center gap-1.5 border px-2 text-[10px] font-medium uppercase tracking-[0.12em] transition-colors sm:min-h-10 sm:px-3 sm:text-[11px] sm:tracking-[0.14em] ${
            isOutOfStock
              ? "cursor-not-allowed border-border-subtle bg-bg-secondary text-muted"
              : justAdded
              ? "border-ink bg-ink text-bg-primary"
              : "border-border-strong bg-bg-primary text-ink hover:border-ink hover:bg-ink hover:text-bg-primary"
          }`}
        >
          {isOutOfStock ? (
            "Out of Stock"
          ) : justAdded ? (
            <>
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Added</span>
            </>
          ) : (
            <>
              <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add to Cart</span>
            </>
          )}
        </button>
      </div>
    </article>
  );
}
