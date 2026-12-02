import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import Container from "@/components/ui/Container";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import ProductCatalogClient from "@/components/products/ProductCatalogClient";
import Skeleton from "@/components/ui/Skeleton";
import {
  getCategoryBySlug,
  getSubcategories,
} from "@/services/categoryService";
import { getProductsSafe } from "@/services/productService";
import { siteConfig } from "@/config/site";
import { ROUTES } from "@/config/routes";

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
  const basePath = ROUTES.CATEGORY(category.slug);
  const canonical = page > 1 ? `${basePath}?page=${page}` : basePath;
  const rawTitle = category.seoTitle || category.name;
  const brandSuffix = `| ${siteConfig.brand.name}`;
  const cleanTitle = rawTitle.endsWith(brandSuffix)
    ? rawTitle.slice(0, -brandSuffix.length).trim()
    : rawTitle;
  const description = category.metaDescription || category.description;

  return {
    title: page > 1 ? `${cleanTitle} — Page ${page}` : cleanTitle,
    description,
    alternates: { canonical },
    openGraph: {
      title: `${cleanTitle} | ${siteConfig.brand.name}`,
      description,
      url: canonical,
      images: category.image ? [{ url: category.image, alt: category.name }] : [],
    },
  };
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

  return (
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

          {subcategories.length ? (
            <div className="mt-5 flex flex-wrap gap-2">
              {subcategories.map((sub) => (
                <Link
                  key={sub.id}
                  href={ROUTES.SUBCATEGORY(category.slug, sub.slug)}
                  className="border border-border-strong bg-surface px-3.5 py-1.5 text-xs font-medium uppercase tracking-[0.1em] text-ink transition-colors hover:border-ink hover:bg-bg-secondary"
                >
                  {sub.name}
                </Link>
              ))}
            </div>
          ) : null}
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
