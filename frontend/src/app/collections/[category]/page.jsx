import { Suspense } from "react";
import { notFound } from "next/navigation";
import Container from "@/components/ui/Container";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import ProductCatalogClient from "@/components/products/ProductCatalogClient";
import JsonLd from "@/components/seo/JsonLd";
import Skeleton from "@/components/ui/Skeleton";
import {
  getCategoryBySlug,
  getSubcategories,
} from "@/services/categoryService";
import { getProductsSafe } from "@/services/productService";
import { siteConfig } from "@/config/site";
import { ROUTES } from "@/config/routes";
import {
  buildBreadcrumbSchema,
  buildCollectionPageSchema,
  buildPageMetadata,
  stripBrandSuffix,
} from "@/utils/seo";

export async function generateMetadata({ params, searchParams }) {
  const { category: categorySlug } = await params;
  const sp = await searchParams;
  const category = await getCategoryBySlug(categorySlug);

  if (!category) {
    return {
      title: "Category Not Found",
      robots: { index: false, follow: false },
    };
  }

  const page = Number(sp?.page) > 1 ? Number(sp.page) : 1;
  const hasFilterParams = Boolean(
    sp?.subcategory ||
      sp?.minPrice ||
      sp?.maxPrice ||
      sp?.metal ||
      sp?.purity ||
      sp?.availability ||
      sp?.sort
  );
  const basePath = ROUTES.CATEGORY(category.slug);
  const canonical = page > 1 ? `${basePath}?page=${page}` : basePath;
  const cleanTitle = category.seoTitle
    ? stripBrandSuffix(category.seoTitle)
    : category.slug === "navratri"
    ? `${category.name} — Oxidised & Festive Jewellery`
    : `${category.name} — Anti-Tarnish Jewellery`;
  const description = category.metaDescription || category.description;
  const isNavratri = category.slug === "navratri";

  return buildPageMetadata({
    title: page > 1 ? `${cleanTitle} — Page ${page}` : cleanTitle,
    description,
    canonical,
    keywords: [
      category.name,
      `${category.name} jewellery`,
      `buy ${category.name.toLowerCase()} online India`,
      ...(isNavratri
        ? [
            "Navratri oxidised earrings",
            "Navratri choker necklace sets",
            "Garba jewellery India",
          ]
        : [
            `anti-tarnish ${category.name.toLowerCase()}`,
            `waterproof ${category.name.toLowerCase()}`,
          ]),
      `${siteConfig.brand.name} ${category.name}`,
    ],
    images: category.image
      ? [{ url: category.image, alt: category.imageAlt || category.name }]
      : undefined,
    robots: hasFilterParams
      ? { index: false, follow: true }
      : siteConfig.seo.allowIndexing
      ? { index: true, follow: true }
      : { index: false, follow: false },
  });
}

async function CategoryPageContent({ category, sp }) {
  const subcategories = await getSubcategories(category.slug);
  const page = Math.max(1, Number(sp?.page) || 1);
  const initialFilters = {
    category: category.slug,
    subcategory: typeof sp?.subcategory === "string" ? sp.subcategory : "",
    minPrice: typeof sp?.minPrice === "string" ? sp.minPrice : "",
    maxPrice: typeof sp?.maxPrice === "string" ? sp.maxPrice : "",
    metal: typeof sp?.metal === "string" ? sp.metal : "",
    purity: typeof sp?.purity === "string" ? sp.purity : "",
    availability: typeof sp?.availability === "string" ? sp.availability : "",
    sort: typeof sp?.sort === "string" ? sp.sort : "featured",
  };

  const initialData = await getProductsSafe({
    category: category.slug,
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
    sort: initialFilters.sort,
    page,
    limit: siteConfig.pagination.pageSize,
  });

  const breadcrumbSchema = buildBreadcrumbSchema([
    { label: "Collections", href: ROUTES.COLLECTIONS },
    { label: category.name, href: ROUTES.CATEGORY(category.slug) },
  ]);

  const collectionSchema = buildCollectionPageSchema({
    name: `${category.name} Collection — ${siteConfig.brand.name}`,
    description: category.metaDescription || category.description,
    url: ROUTES.CATEGORY(category.slug),
    products: initialData.items,
  });

  return (
    <>
      <JsonLd data={breadcrumbSchema} />
      <JsonLd data={collectionSchema} />
      <main className="flex-1 pb-16">
      <Container>
        <Breadcrumbs
          items={[
            { label: "Collections", href: ROUTES.COLLECTIONS },
            { label: category.name },
          ]}
        />

        <header className="border-b border-border-subtle pb-8 pt-2">
          <p className="text-xs font-medium uppercase tracking-[0.22em] text-gold-text">
            Collection
          </p>
          <h1 className="mt-2 font-serif text-3xl font-normal text-ink sm:text-4xl">
            {category.name}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
            {category.description}
          </p>
        </header>

        <div className="mt-8">
          <ProductCatalogClient
            initialData={initialData}
            subcategories={subcategories}
            initialFilters={initialFilters}
            lockedCategory
          />
        </div>
      </Container>
    </main>
    </>
  );
}

export default async function CategoryPage({ params, searchParams }) {
  const [{ category: categorySlug }, sp] = await Promise.all([
    params,
    searchParams,
  ]);
  const category = await getCategoryBySlug(categorySlug);

  if (!category) {
    notFound();
  }

  return (
    <Suspense
      fallback={
        <Container className="py-12">
          <Skeleton className="h-96 w-full" />
        </Container>
      }
    >
      <CategoryPageContent category={category} sp={sp} />
    </Suspense>
  );
}
