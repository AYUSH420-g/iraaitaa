import { Suspense } from "react";
import Container from "@/components/ui/Container";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import ProductCatalogClient from "@/components/products/ProductCatalogClient";
import JsonLd from "@/components/seo/JsonLd";
import Skeleton from "@/components/ui/Skeleton";
import { ProductCardSkeleton } from "@/components/ui/PageSkeletons";
import { getCategories, getSubcategories } from "@/services/categoryService";
import { getProductsSafe } from "@/services/productService";
import { siteConfig } from "@/config/site";
import { ROUTES } from "@/config/routes";
import {
  buildBreadcrumbSchema,
  buildCollectionPageSchema,
  buildPageMetadata,
} from "@/utils/seo";

export async function generateMetadata({ searchParams }) {
  const sp = await searchParams;
  const page = Number(sp?.page) > 1 ? Number(sp.page) : 1;
  const hasFilterParams = Boolean(
    sp?.category ||
      sp?.subcategory ||
      sp?.minPrice ||
      sp?.maxPrice ||
      sp?.metal ||
      sp?.purity ||
      sp?.availability ||
      sp?.sort
  );

  const canonicalPath =
    page > 1 ? `${ROUTES.PRODUCTS}?page=${page}` : ROUTES.PRODUCTS;

  return buildPageMetadata({
    title: page > 1 ? `All Jewellery — Page ${page}` : "All Jewellery",
    description:
      "Browse Iraaitaa's complete anti-tarnish fine jewellery catalogue including rings, earrings, necklaces, bracelets, bangles, pendants, and bridal sets.",
    canonical: canonicalPath,
    keywords: [
      "buy anti-tarnish jewellery online",
      "everyday luxury jewellery catalogue",
      "gold and silver jewellery India",
    ],
    robots: hasFilterParams
      ? { index: false, follow: true }
      : siteConfig.seo.allowIndexing
      ? { index: true, follow: true }
      : { index: false, follow: false },
  });
}

async function ProductsCatalogLoader({ searchParams }) {
  const sp = await searchParams;
  const initialFilters = {
    category: typeof sp?.category === "string" ? sp.category : "",
    subcategory: typeof sp?.subcategory === "string" ? sp.subcategory : "",
    minPrice: typeof sp?.minPrice === "string" ? sp.minPrice : "",
    maxPrice: typeof sp?.maxPrice === "string" ? sp.maxPrice : "",
    metal: typeof sp?.metal === "string" ? sp.metal : "",
    purity: typeof sp?.purity === "string" ? sp.purity : "",
    availability: typeof sp?.availability === "string" ? sp.availability : "",
    sort: typeof sp?.sort === "string" ? sp.sort : "featured",
    query: typeof sp?.q === "string" ? sp.q : "",
  };
  const page = Math.max(1, Number(sp?.page) || 1);

  const [categories, subcategories, initialData] = await Promise.all([
    getCategories(),
    getSubcategories(),
    getProductsSafe({
      category: initialFilters.category || undefined,
      subcategory: initialFilters.subcategory || undefined,
      minPrice: initialFilters.minPrice
        ? Number(initialFilters.minPrice)
        : undefined,
      maxPrice: initialFilters.maxPrice
        ? Number(initialFilters.maxPrice)
        : undefined,
      metal: initialFilters.metal || undefined,
      purity: initialFilters.purity || undefined,
      availability: initialFilters.availability || undefined,
      query: initialFilters.query || undefined,
      sort: initialFilters.sort,
      page,
      limit: siteConfig.pagination.pageSize,
    }),
  ]);

  const breadcrumbSchema = buildBreadcrumbSchema([
    { label: "All Jewellery", href: ROUTES.PRODUCTS },
  ]);
  const collectionSchema = buildCollectionPageSchema({
    name: `All Fine Jewellery — ${siteConfig.brand.name}`,
    description:
      "Browse Iraaitaa's complete anti-tarnish fine jewellery catalogue including rings, earrings, necklaces, bracelets, kadas, and pendants.",
    url: ROUTES.PRODUCTS,
    products: initialData.items,
  });

  return (
    <>
      <JsonLd data={breadcrumbSchema} />
      <JsonLd data={collectionSchema} />
      <ProductCatalogClient
        initialData={initialData}
        categories={categories}
        subcategories={subcategories}
        initialFilters={initialFilters}
      />
    </>
  );
}

function CatalogFallback() {
  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12" aria-hidden="true">
      <div className="hidden lg:col-span-3 lg:block">
        <Skeleton className="h-[460px] w-full" />
      </div>
      <div className="lg:col-span-9">
        <div className="flex items-center justify-between border-b border-border-subtle pb-4">
          <Skeleton className="h-5 w-36" />
          <Skeleton className="h-10 w-44" />
        </div>
        <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4 xl:gap-x-3 xl:gap-y-6">
          {Array.from({ length: 6 }).map((_, idx) => (
            <ProductCardSkeleton key={idx} />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function ProductsPage({ searchParams }) {
  return (
    <main className="flex-1 pb-16">
      <Container>
        <Breadcrumbs items={[{ label: "All Jewellery" }]} />

        <header className="border-b border-border-subtle pb-8 pt-2">
          <p className="text-xs font-medium uppercase tracking-[0.22em] text-gold-text">
            Complete Catalogue
          </p>
          <h1 className="mt-2 font-serif text-3xl font-normal text-ink sm:text-4xl">
            All Fine Jewellery
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
            Everyday gold that stays golden. Explore water-resistant,
            anti-tarnish pieces crafted for effortless layering and lasting
            shine. Filter by category, availability, or price.
          </p>
        </header>

        <div className="mt-8">
          <Suspense fallback={<CatalogFallback />}>
            <ProductsCatalogLoader searchParams={searchParams} />
          </Suspense>
        </div>
      </Container>
    </main>
  );
}
