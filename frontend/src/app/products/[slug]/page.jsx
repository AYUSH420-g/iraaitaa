import { Suspense } from "react";
import dynamic from "next/dynamic";
import { notFound } from "next/navigation";
import Container from "@/components/ui/Container";
import Badge from "@/components/ui/Badge";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import ProductGallery from "@/components/products/ProductGallery";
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
import { buildPageMetadata, toAbsoluteUrl } from "@/utils/seo";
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
  const primaryImage = product.images?.[0];
  const rawTitle = product.seoTitle || product.name;
  const brandSuffix = `| ${siteConfig.brand.name}`;
  const title = rawTitle.endsWith(brandSuffix)
    ? { absolute: rawTitle }
    : rawTitle;
  const description =
    product.metaDescription || product.shortDescription || product.description;

  const productKeywords = [
    product.name,
    product.category?.name,
    product.subcategory?.name,
    product.metalType,
    product.purity,
    product.gemstone,
    `${product.name} ${siteConfig.brand.name}`,
  ].filter(Boolean);

  return buildPageMetadata({
    title,
    description,
    canonical,
    keywords: productKeywords,
    images: primaryImage ? [{ url: primaryImage.url, alt: primaryImage.alt }] : undefined,
  });
}

async function ProductDetailContent({ product }) {
  const relatedProducts = await getRelatedProducts(
    product.id,
    product.categoryId,
    4
  );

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
  const productTags = [
    product.isNewArrival ? { label: "New Arrival", variant: "dark" } : null,
    product.isBestSeller ? { label: "Best Seller", variant: "dark" } : null,
    product.isTopRated ? { label: "Top Rated", variant: "gold" } : null,
    product.isTrending ? { label: "Trending", variant: "dark" } : null,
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

  const specifications = [
    { label: "SKU", value: product.sku },
    { label: "Category", value: product.category?.name },
    { label: "Subcategory", value: product.subcategory?.name },
    { label: "Metal Type", value: product.metalType },
    { label: "Purity", value: product.purity },
    { label: "Approx. Weight", value: product.weight },
    { label: "Dimensions / Size", value: product.size },
    { label: "Gemstone", value: product.gemstone },
  ].filter((spec) => Boolean(spec.value));

  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.sku,
    description: product.description,
    ...(product.category?.name ? { category: product.category.name } : {}),
    ...(product.metalType ? { material: product.metalType } : {}),
    image: (product.images || []).map((img) => toAbsoluteUrl(img.url)),
    brand: {
      "@type": "Brand",
      name: siteConfig.brand.name,
    },
    offers: {
      "@type": "Offer",
      priceCurrency: siteConfig.currency.code,
      price: product.price,
      availability: availability.schema,
      url: toAbsoluteUrl(ROUTES.PRODUCT_DETAIL(product.slug)),
      seller: {
        "@type": "Organization",
        name: siteConfig.brand.name,
      },
    },
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: siteConfig.urls.siteUrl,
      },
      ...breadcrumbItems.map((item, idx) => ({
        "@type": "ListItem",
        position: idx + 2,
        name: item.label,
        ...(item.href
          ? { item: `${siteConfig.urls.siteUrl}${item.href}` }
          : {}),
      })),
    ],
  };

  return (
    <>
      <JsonLd data={productSchema} />
      <JsonLd data={breadcrumbSchema} />

      <main className="flex-1">
        <Container className="pb-16">
          <Breadcrumbs items={breadcrumbItems} />

          <div className="mt-4 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-6">
              <ProductGallery
                images={product.images}
                productName={product.name}
              />
            </div>

            <div className="lg:col-span-6">
              <div className="flex flex-wrap items-center gap-2">
                {product.category ? (
                  <span className="text-xs font-medium uppercase tracking-[0.18em] text-gold-text">
                    {product.category.name}
                    {product.subcategory ? ` · ${product.subcategory.name}` : ""}
                  </span>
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

              <div className="mt-5 flex flex-wrap items-baseline gap-3 border-y border-border-subtle py-4">
                <span className="text-2xl font-semibold text-ink sm:text-3xl">
                  {formatPriceINR(product.price)}
                </span>
                {product.originalPrice &&
                product.originalPrice > product.price ? (
                  <span className="text-base text-muted line-through">
                    {formatPriceINR(product.originalPrice)}
                  </span>
                ) : null}
                {discountPct > 0 ? (
                  <span className="bg-gold px-2.5 py-0.5 text-xs font-semibold uppercase tracking-[0.1em] text-ink">
                    Save {discountPct}%
                  </span>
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

              <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
                {product.description}
              </p>

              <div className="mt-7">
                <ProductActions product={product} />
              </div>

              <section className="mt-10" aria-labelledby="specs-heading">
                <h2
                  id="specs-heading"
                  className="font-serif text-xl font-normal text-ink"
                >
                  Piece Specifications
                </h2>
                <dl className="mt-4 divide-y divide-border-subtle border-y border-border-subtle">
                  {specifications.map((spec) => (
                    <div
                      key={spec.label}
                      className="flex items-center justify-between gap-4 py-3 text-sm"
                    >
                      <dt className="text-muted">{spec.label}</dt>
                      <dd className="text-right font-medium text-ink">
                        {spec.value}
                      </dd>
                    </div>
                  ))}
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
                {product.careInstructions ? (
                  <p className="mt-3 text-xs leading-relaxed text-muted sm:text-sm">
                    {product.careInstructions}
                  </p>
                ) : (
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
                )}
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
              <div className="mt-8 grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-4">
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
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <Skeleton className="aspect-[3/4] w-full lg:col-span-6" />
            <Skeleton className="h-96 w-full lg:col-span-6" />
          </div>
        </Container>
      }
    >
      <ProductDetailContent product={product} />
    </Suspense>
  );
}
