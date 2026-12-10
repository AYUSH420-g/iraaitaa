import { Suspense } from "react";
import Container from "@/components/ui/Container";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import ProductCard from "@/components/products/ProductCard";
import HeaderSearch from "@/components/search/HeaderSearch";
import Button from "@/components/ui/Button";
import Skeleton from "@/components/ui/Skeleton";
import { getProductsSafe } from "@/services/productService";
import { ROUTES } from "@/config/routes";
import { sanitizeTextInput } from "@/utils/sanitize";

export const metadata = {
  title: "Search Jewellery",
  description: "Search fine jewellery by name, category, metal, or SKU.",
  robots: { index: false, follow: true },
};

async function SearchResultsContent({ searchParams }) {
  const sp = await searchParams;
  const query = sanitizeTextInput(typeof sp?.q === "string" ? sp.q : "");
  const results = query
    ? await getProductsSafe({ query, limit: 24, page: 1 })
    : { items: [], pagination: { total: 0 } };

  if (!query) {
    return (
      <div className="mt-8 border border-border-subtle bg-surface p-8 text-center sm:p-12">
        <p className="text-sm text-muted">
          Enter a keyword such as <span className="text-ink">Solitaire</span>,{" "}
          <span className="text-ink">Pearl</span>,{" "}
          <span className="text-ink">925 Silver</span>, or a product SKU above.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-8">
      <p className="text-sm text-muted">
        Showing{" "}
        <span className="font-medium text-ink">{results.pagination.total}</span>{" "}
        {results.pagination.total === 1 ? "result" : "results"} for &ldquo;
        <span className="font-medium text-ink">{query}</span>&rdquo;
      </p>

      {results.items.length === 0 ? (
        <div className="mt-6 border border-border-subtle bg-surface px-6 py-14 text-center">
          <h2 className="font-serif text-2xl text-ink">No matching pieces</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted">
            We couldn&apos;t find any jewellery matching &ldquo;{query}&rdquo;.
            Explore our complete collection instead.
          </p>
          <Button href={ROUTES.PRODUCTS} variant="primary" className="mt-6">
            Browse All Jewellery
          </Button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 lg:gap-x-3 lg:gap-y-6">
          {results.items.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function SearchPage({ searchParams }) {
  return (
    <main className="flex-1 pb-16">
      <Container>
        <Breadcrumbs items={[{ label: "Search" }]} />

        <header className="border-b border-border-subtle pb-8 pt-2">
          <p className="text-xs font-medium uppercase tracking-[0.22em] text-gold-text">
            Catalogue Search
          </p>
          <h1 className="mt-2 font-serif text-3xl font-normal text-ink sm:text-4xl">
            Search Jewellery
          </h1>
          <div className="mt-5 max-w-xl">
            <HeaderSearch />
          </div>
        </header>

        <Suspense
          fallback={
            <div className="mt-8 grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 lg:gap-x-3 lg:gap-y-6">
              <Skeleton className="aspect-[4/5] w-full lg:aspect-[9/10]" />
              <Skeleton className="aspect-[4/5] w-full lg:aspect-[9/10]" />
              <Skeleton className="aspect-[4/5] w-full lg:aspect-[9/10]" />
              <Skeleton className="aspect-[4/5] w-full lg:aspect-[9/10]" />
            </div>
          }
        >
          <SearchResultsContent searchParams={searchParams} />
        </Suspense>
      </Container>
    </main>
  );
}
