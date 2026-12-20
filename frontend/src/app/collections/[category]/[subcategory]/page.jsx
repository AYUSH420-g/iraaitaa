import { Suspense } from "react";
import { notFound } from "next/navigation";
import Container from "@/components/ui/Container";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import ProductCatalogClient from "@/components/products/ProductCatalogClient";
import JsonLd from "@/components/seo/JsonLd";
import Skeleton from "@/components/ui/Skeleton";
import { getSubcategoryBySlug } from "@/services/categoryService";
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
  const [{ category: categorySlug, subcategory: subcategorySlug }, sp] =
    await Promise.all([params, searchParams]);
  const match = await getSubcategoryBySlug(categorySlug, subcategorySlug);

  if (!match) {
    return {
      title: "Subcategory Not Found",
      robots: { index: false, follow: false },
    };
  }

  const page = Number(sp?.page) > 1 ? Number(sp.page) : 1;
  const hasFilterParams = Boolean(
    sp?.minPrice ||
      sp?.maxPrice ||
      sp?.metal ||
      sp?.purity ||
      sp?.availability ||
      sp?.sort
  );
  const basePath = ROUTES.SUBCATEGORY(
    match.category.slug,
    match.subcategory.slug
  );
  const canonical = page > 1 ? `${basePath}?page=${page}` : basePath;
  const baseTitle = match.subcategory.seoTitle
    ? stripBrandSuffix(match.subcategory.seoTitle)
    : `${match.subcategory.name} — ${match.category.name}`;
  const title = page > 1 ? `${baseTitle} — Page ${page}` : baseTitle;

  const isNavratri = match.category.slug === "navratri";

  return buildPageMetadata({
    title,
    description:
      match.subcategory.metaDescription ||
      match.subcategory.description ||
      (isNavratri
        ? `Shop ${match.subcategory.name.toLowerCase()} in our ${match.category.name} collection at ${siteConfig.brand.name}.`
        : `Shop anti-tarnish ${match.subcategory.name.toLowerCase()} in our ${match.category.name.toLowerCase()} collection at ${siteConfig.brand.name}.`),
    canonical,
    keywords: [
      match.subcategory.name,
      match.category.name,
      `${match.subcategory.name} ${match.category.name}`,
      `buy ${match.subcategory.name.toLowerCase()} online`,
      ...(isNavratri
        ? [
            `Navratri ${match.subcategory.name.toLowerCase()}`,
            "Garba jewellery India",
          ]
        : [
            `anti-tarnish ${match.subcategory.name.toLowerCase()}`,
            `waterproof ${match.category.name.toLowerCase()} India`,
          ]),
    ],
    images: match.subcategory.image
      ? [{ url: match.subcategory.image, alt: match.subcategory.name }]
      : match.category.image
      ? [{ url: match.category.image, alt: match.category.name }]
      : undefined,
    robots: hasFilterParams
      ? { index: false, follow: true }
      : siteConfig.seo.allowIndexing
      ? { index: true, follow: true }
      : { index: false, follow: false },
  });
}

async function SubcategoryPageContent({ category, subcategory, sp }) {
  const page = Math.max(1, Number(sp?.page) || 1);
  const initialFilters = {
    category: category.slug,
    subcategory: subcategory.slug,
    minPrice: typeof sp?.minPrice === "string" ? sp.minPrice : "",
    maxPrice: typeof sp?.maxPrice === "string" ? sp.maxPrice : "",
    metal: typeof sp?.metal === "string" ? sp.metal : "",
    purity: typeof sp?.purity === "string" ? sp.purity : "",
    availability: typeof sp?.availability === "string" ? sp.availability : "",
    sort: typeof sp?.sort === "string" ? sp.sort : "featured",
  };

  const initialData = await getProductsSafe({
    category: category.slug,
    subcategory: subcategory.slug,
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
    {
      label: subcategory.name,
      href: ROUTES.SUBCATEGORY(category.slug, subcategory.slug),
    },
  ]);

  const collectionSchema = buildCollectionPageSchema({
    name: `${subcategory.name} — ${category.name} | ${siteConfig.brand.name}`,
    description:
      subcategory.metaDescription ||
      subcategory.description ||
      category.description,
    url: ROUTES.SUBCATEGORY(category.slug, subcategory.slug),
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
            { label: category.name, href: ROUTES.CATEGORY(category.slug) },
            { label: subcategory.name },
          ]}
        />

        <header className="border-b border-border-subtle pb-8 pt-2">
          <p className="text-xs font-medium uppercase tracking-[0.22em] text-gold-text">
            {category.name}
          </p>
          <h1 className="mt-2 font-serif text-3xl font-normal text-ink sm:text-4xl">
            {subcategory.name}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
            {subcategory.description || category.description}
          </p>
        </header>

        <div className="mt-8">
          <ProductCatalogClient
            initialData={initialData}
            initialFilters={initialFilters}
            lockedCategory
            lockedSubcategory
          />
        </div>
      </Container>
    </main>
    </>
  );
}

export default async function SubcategoryPage({ params, searchParams }) {
  const [{ category: categorySlug, subcategory: subcategorySlug }, sp] =
    await Promise.all([params, searchParams]);
  const match = await getSubcategoryBySlug(categorySlug, subcategorySlug);

  if (!match) {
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
      <SubcategoryPageContent
        category={match.category}
        subcategory={match.subcategory}
        sp={sp}
      />
    </Suspense>
  );
}
