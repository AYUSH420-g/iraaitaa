import { Suspense } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Sparkles } from "lucide-react";
import Container from "@/components/ui/Container";
import Badge from "@/components/ui/Badge";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import ProductGallery from "@/components/products/ProductGallery";
import ProductDescription from "@/components/products/ProductDescription";
import ProductActions from "@/components/products/ProductActions";
import ProductCard from "@/components/products/ProductCard";
import LazySection from "@/components/ui/LazySection";
import JsonLd from "@/components/seo/JsonLd";
import Skeleton from "@/components/ui/Skeleton";

const RecentlyViewed = dynamic(() =>
  import("@/components/products/RecentlyViewed")
);
import {
  getProductBySlug,
  getRelatedProducts,
} from "@/services/productService";
import { siteConfig } from "@/config/site";
import { ROUTES } from "@/config/routes";
import { isAntiTarnishProduct } from "@/data/antiTarnish";
import {
  buildBreadcrumbSchema,
  buildPageMetadata,
  buildProductMetaDescription,
  buildProductSchema,
  buildProductSeoTitle,
} from "@/utils/seo";
import {
  calculateDiscountPercentage,
  formatPriceINR,
} from "@/utils/formatPrice";

const AVAILABILITY_META = {
  in_stock: {
    label: "In Stock — Ready to Dispatch",
    schema: "https://schema.org/InStock",
    tone: "text-success",
  },
  made_to_order: {
    label: "Made to Order (7–14 Business Days)",
    schema: "https://schema.org/MadeToOrder",
    tone: "text-gold-text",
  },
  out_of_stock: {
    label: "Currently Out of Stock",
    schema: "https://schema.org/OutOfStock",
    tone: "text-error",
  },
};

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    return {
      title: "Product Not Found",
      robots: { index: false, follow: false },
    };
  }

  const canonical = ROUTES.PRODUCT_DETAIL(product.slug);
  const productImages = (product.images || [])
    .filter((img) => img?.url)
    .map((img) => ({
      url: img.url,
      alt: img.alt || product.name,
    }));

  const rawTitle = buildProductSeoTitle(product);
  const description = buildProductMetaDescription(product);

  const categoryLower = product.category?.name?.toLowerCase() || "";
  const subcategoryLower = product.subcategory?.name?.toLowerCase() || "";
  const antiTarnish = isAntiTarnishProduct(product);

  const productKeywords = [
    product.name,
    `buy ${product.name} online`,
    `${product.name} price`,
    `${product.name} ${siteConfig.brand.name}`,
    product.category?.name,
    product.subcategory?.name,
    ...(antiTarnish
      ? [
          categoryLower ? `anti-tarnish ${categoryLower}` : null,
          categoryLower ? `waterproof ${categoryLower}` : null,
        ]
      : [
          "oxidised jewellery India",
          "Navratri festive jewellery",
        ]),
    subcategoryLower ? `${subcategoryLower} India` : null,
    product.metalType,
    product.gemstone,
  ].filter(Boolean);

  return buildPageMetadata({
    title: rawTitle,
    description,
    canonical,
    keywords: productKeywords,
    images: productImages.length ? productImages : undefined,
  });
}

async function ProductDetailContent({ product }) {
  const relatedProducts = await getRelatedProducts(
    product.id,
    product.categoryId,
    4
  );

  const hasDiscount =
    typeof product.originalPrice === "number" &&
    product.originalPrice > product.price;
  const discountPct = calculateDiscountPercentage(
    product.price,
    product.originalPrice
  );
  const availability =
    AVAILABILITY_META[product.availability] || AVAILABILITY_META.in_stock;
  const rawStockQty = Number(product.stockQuantity);
  const lowStockCount =
    product.availability === "in_stock" &&
    Number.isInteger(rawStockQty) &&
    rawStockQty >= 1 &&
    rawStockQty <= 10
      ? rawStockQty
      : null;
  const customProductTags = Array.isArray(product.customTags)
    ? product.customTags
        .filter((tag) => typeof tag === "string" && tag.trim())
        .map((tag) => ({ label: tag.trim(), variant: "dark" }))
    : [];

  const productTags = [
    product.isNewArrival ? { label: "New Arrival", variant: "dark" } : null,
    product.isBestSeller ? { label: "Best Seller", variant: "dark" } : null,
    product.isTopRated ? { label: "Top Rated", variant: "gold" } : null,
    product.isTrending ? { label: "Trending", variant: "dark" } : null,
    ...customProductTags,
  ].filter(Boolean);

  const breadcrumbItems = [];
  if (product.category) {
    breadcrumbItems.push({
      label: product.category.name,
      href: ROUTES.CATEGORY(product.category.slug),
    });
  }
  if (product.category && product.subcategory) {
    breadcrumbItems.push({
      label: product.subcategory.name,
      href: ROUTES.SUBCATEGORY(product.category.slug, product.subcategory.slug),
    });
  }
  breadcrumbItems.push({ label: product.name });

  const isAntiTarnish = isAntiTarnishProduct(product);
  const productSchema = buildProductSchema(product, availability.schema);
  const breadcrumbSchema = buildBreadcrumbSchema(breadcrumbItems);

  return (
    <>
      <JsonLd data={productSchema} />
      <JsonLd data={breadcrumbSchema} />

      <main className="flex-1">
        <Container className="pb-16">
          <Breadcrumbs items={breadcrumbItems} />

          <div className="mx-auto mt-4 grid w-full max-w-[1030px] grid-cols-1 gap-6 md:grid-cols-[minmax(0,588fr)_minmax(0,660fr)] md:items-start md:gap-[clamp(24px,5vw,72px)]">
            <div>
              <ProductGallery
                images={product.images}
                productName={product.name}
              />
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-1.5 text-xs font-medium uppercase tracking-[0.18em] text-gold-text">
                {product.category ? (
                  <Link
                    href={ROUTES.CATEGORY(product.category.slug)}
                    className="hover:underline underline-offset-4"
                  >
                    {product.category.name}
                  </Link>
                ) : null}
                {product.category && product.subcategory ? (
                  <>
                    <span aria-hidden="true">·</span>
                    <Link
                      href={ROUTES.SUBCATEGORY(
                        product.category.slug,
                        product.subcategory.slug
                      )}
                      className="hover:underline underline-offset-4"
                    >
                      {product.subcategory.name}
                    </Link>
                  </>
                ) : null}
              </div>

              {productTags.length > 0 ? (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {productTags.map((tag) => (
                    <Badge key={tag.label} variant={tag.variant}>
                      {tag.label}
                    </Badge>
                  ))}
                </div>
              ) : null}

              <h1 className="mt-3 font-serif text-3xl font-normal leading-tight text-ink sm:text-4xl">
                {product.name}
              </h1>

              <p className="mt-2 font-mono text-xs text-muted">
                SKU: {product.sku}
              </p>

              <div className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1 border-y border-border-subtle py-4">
                <span className="text-2xl font-semibold text-ink sm:text-3xl">
                  {formatPriceINR(product.price)}
                </span>
                {hasDiscount ? (
                  <>
                    <span className="text-base text-muted line-through">
                      {formatPriceINR(product.originalPrice)}
                    </span>
                    {discountPct > 0 ? (
                      <span className="text-sm font-semibold text-green-700 sm:text-base">
                        ({discountPct}% off)
                      </span>
                    ) : null}
                  </>
                ) : null}
              </div>

              {lowStockCount !== null ? (
                <p className="mt-4 text-xs font-semibold uppercase tracking-[0.14em] text-error">
                  Hurry, only {lowStockCount} left! — Ready to Dispatch
                </p>
              ) : (
                <p
                  className={`mt-4 text-xs font-medium uppercase tracking-[0.14em] ${availability.tone}`}
                >
                  {availability.label}
                </p>
              )}

              <ProductDescription description={product.description} />

              {isAntiTarnish ? (
                <section
                  aria-label="Anti-Tarnish Jewellery Information"
                  className="mt-5 border border-border-subtle bg-bg-secondary/45 px-4 py-3.5"
                >
                  <div className="flex items-start gap-2.5">
                    <Sparkles
                      className="mt-0.5 h-4 w-4 shrink-0 text-gold-text"
                      aria-hidden="true"
                    />
                    <div className="text-xs leading-relaxed text-muted sm:text-sm">
                      <p className="font-medium text-ink">
                        Anti-Tarnish Everyday Luxury
                      </p>
                      <p className="mt-0.5">
                        Crafted with corrosion-resistant materials and
                        protective finishes to resist fading, water, and sweat.
                      </p>
                      <Link
                        href={ROUTES.ANTI_TARNISH}
                        className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-gold-text underline underline-offset-4 transition-colors hover:text-ink"
                      >
                        <span>Learn More About Anti-Tarnish Jewellery</span>
                        <ArrowRight className="h-3 w-3" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </section>
              ) : null}

              <div className="mt-7">
                <ProductActions product={product} />
              </div>

              <section
                className="mt-8 border border-border-subtle bg-surface p-5 sm:p-6"
                aria-labelledby="highlights-heading"
              >
                <h2
                  id="highlights-heading"
                  className="font-serif text-lg font-normal text-ink"
                >
                  Product Highlights
                </h2>
                <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-xs sm:text-sm">
                  {product.category ? (
                    <>
                      <dt className="text-muted">Category</dt>
                      <dd className="font-medium text-ink">
                        <Link
                          href={ROUTES.CATEGORY(product.category.slug)}
                          className="hover:text-gold-text hover:underline underline-offset-4"
                        >
                          {product.category.name}
                        </Link>
                      </dd>
                    </>
                  ) : null}
                  {product.category && product.subcategory ? (
                    <>
                      <dt className="text-muted">Style</dt>
                      <dd className="font-medium text-ink">
                        <Link
                          href={ROUTES.SUBCATEGORY(
                            product.category.slug,
                            product.subcategory.slug
                          )}
                          className="hover:text-gold-text hover:underline underline-offset-4"
                        >
                          {product.subcategory.name}
                        </Link>
                      </dd>
                    </>
                  ) : null}
                  <dt className="text-muted">Finish</dt>
                  <dd className="font-medium text-ink">
                    {isAntiTarnish
                      ? "Anti-Tarnish Everyday Luxury"
                      : "Handcrafted Festive & Artisanal"}
                  </dd>
                  <dt className="text-muted">SKU</dt>
                  <dd className="font-mono text-xs text-ink">{product.sku}</dd>
                </dl>
              </section>

              <section
                className="mt-8 border border-border-subtle bg-bg-secondary/55 p-5 sm:p-6"
                aria-labelledby="care-heading"
              >
                <h2
                  id="care-heading"
                  className="font-serif text-lg font-normal text-ink"
                >
                  Jewellery Care Guide
                </h2>
                <ul className="mt-3 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-muted sm:text-sm">
                  <li>
                    Store individually in your lined Iraaitaa keepsake pouch
                    away from direct moisture and heat.
                  </li>
                  <li>
                    Apply perfumes, lotions, and hairspray before putting on
                    fine gold, silver, or pearl jewellery.
                  </li>
                  <li>
                    Gently wipe with a soft dry microfibre cloth after wear to
                    preserve surface lustre.
                  </li>
                </ul>
              </section>
            </div>
          </div>
        </Container>

        {relatedProducts.length ? (
          <section
            className="border-t border-border-subtle bg-bg-secondary/40 py-14 sm:py-16"
            aria-labelledby="related-products-heading"
          >
            <Container>
              <h2
                id="related-products-heading"
                className="font-serif text-2xl font-normal text-ink sm:text-3xl"
              >
                You May Also Like
              </h2>
              <div className="mt-8 grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 lg:gap-x-3 lg:gap-y-6">
                {relatedProducts.map((rel) => (
                  <ProductCard key={rel.id} product={rel} />
                ))}
              </div>
            </Container>
          </section>
        ) : null}

        <LazySection minHeightClass="h-64 sm:h-80">
          <RecentlyViewed currentProduct={product} />
        </LazySection>
      </main>
    </>
  );
}

export default async function ProductDetailPage({ params }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  return (
    <Suspense
      fallback={
        <Container className="py-16">
          <div className="mx-auto grid w-full max-w-[1030px] grid-cols-1 gap-6 md:grid-cols-[minmax(0,588fr)_minmax(0,660fr)] md:items-start md:gap-[clamp(24px,5vw,72px)]">
            <Skeleton className="aspect-square w-full" />
            <Skeleton className="h-96 w-full" />
          </div>
        </Container>
      }
    >
      <ProductDetailContent product={product} />
    </Suspense>
  );
}
