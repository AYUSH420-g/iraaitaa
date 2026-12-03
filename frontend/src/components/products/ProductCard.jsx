import Link from "next/link";
import ProductImage from "@/components/products/ProductImage";
import { ROUTES } from "@/config/routes";
import {
  calculateDiscountPercentage,
  formatPriceINR,
} from "@/utils/formatPrice";

const AVAILABILITY_LABELS = {
  in_stock: "In Stock",
  made_to_order: "Made to Order",
  out_of_stock: "Out of Stock",
};

export default function ProductCard({ product, priority = false }) {
  const primaryImage = product.images?.[0];
  const secondaryImage = product.images?.[1];
  const discountPct = calculateDiscountPercentage(
    product.price,
    product.originalPrice
  );
  const availabilityLabel =
    AVAILABILITY_LABELS[product.availability] || "Available";
  const detailHref = ROUTES.PRODUCT_DETAIL(product.slug);

  return (
    <article className="group flex h-full flex-col border border-border-subtle bg-surface transition-colors duration-200 hover:border-border-strong">
      <Link
        href={detailHref}
        className="relative block aspect-[3/4] w-full overflow-hidden bg-bg-secondary"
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

        {/* Top-left GIVA-inspired clean ribbon badges */}
        <div className="pointer-events-none absolute top-2.5 left-2.5 flex flex-col items-start gap-1.5">
          {product.isNewArrival ? (
            <span className="bg-ink px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-bg-primary">
              New
            </span>
          ) : null}
          {discountPct > 0 ? (
            <span className="bg-gold px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-ink">
              {discountPct}% Off
            </span>
          ) : null}
        </div>
      </Link>

      <div className="flex flex-1 flex-col justify-between p-2.5 sm:p-4">
        <div>
          <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 sm:gap-x-2">
            <span className="text-sm font-semibold text-ink sm:text-base">
              {formatPriceINR(product.price)}
            </span>
            {product.originalPrice && product.originalPrice > product.price ? (
              <span className="text-[11px] text-muted line-through sm:text-xs">
                {formatPriceINR(product.originalPrice)}
              </span>
            ) : null}
          </div>

          <p className="mt-1 text-[10px] font-medium uppercase tracking-[0.12em] text-gold-text sm:mt-1.5 sm:text-[11px] sm:tracking-[0.14em]">
            {product.category?.name || "Fine Jewellery"}
          </p>

          <h3 className="mt-0.5 font-serif text-[13px] leading-snug font-normal text-ink sm:mt-1 sm:text-base">
            <Link
              href={detailHref}
              className="line-clamp-2 transition-colors hover:text-gold-text"
            >
              {product.name}
            </Link>
          </h3>
        </div>

        <div className="mt-2.5 border-t border-border-subtle pt-2.5 sm:mt-3 sm:pt-3">
          <div className="flex items-center justify-between gap-1.5 text-[10px] text-muted sm:gap-2 sm:text-[11px]">
            <span className="truncate">{product.metalType}</span>
            <span
              className={`shrink-0 ${
                product.availability === "out_of_stock"
                  ? "text-error"
                  : "text-muted"
              }`}
            >
              {availabilityLabel}
            </span>
          </div>

          <Link
            href={detailHref}
            className="mt-2.5 flex min-h-8 w-full items-center justify-center border border-border-strong bg-bg-primary px-2 text-[10px] font-medium uppercase tracking-[0.12em] text-ink transition-colors hover:border-ink hover:bg-ink hover:text-bg-primary sm:mt-3 sm:min-h-9 sm:px-3 sm:text-[11px] sm:tracking-[0.14em]"
          >
            View Piece
          </Link>
        </div>
      </div>
    </article>
  );
}
