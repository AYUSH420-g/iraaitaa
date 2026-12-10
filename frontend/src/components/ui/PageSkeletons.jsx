import Container from "@/components/ui/Container";
import Skeleton from "@/components/ui/Skeleton";

export function ProductCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex h-full flex-col border border-border-subtle bg-surface"
    >
      <Skeleton className="aspect-[4/5] w-full lg:aspect-[9/10]" />
      <div className="flex flex-1 flex-col justify-between p-2.5 sm:p-4">
        <div>
          <div className="flex items-center gap-2">
            <Skeleton className="h-4 w-20 sm:h-5" />
            <Skeleton className="h-3 w-14" />
          </div>
          <Skeleton className="mt-2 h-4 w-full" />
          <Skeleton className="mt-1 h-4 w-2/3" />
        </div>
        <Skeleton className="mt-3 h-9 w-full sm:h-10" />
      </div>
    </div>
  );
}

export function HomePageSkeleton() {
  return (
    <main className="flex-1" aria-busy="true" aria-label="Loading homepage">
      {/* Hero Skeleton */}
      <div className="border-b border-border-subtle bg-bg-secondary/50">
        <Skeleton className="min-h-[290px] w-full sm:min-h-[480px] lg:min-h-[600px]" />
      </div>

      {/* Shop by Category Skeleton */}
      <section className="py-8 sm:py-14 lg:py-16">
        <Container>
          <div className="flex items-end justify-between gap-4">
            <div>
              <Skeleton className="h-3 w-28" />
              <Skeleton className="mt-2 h-7 w-48 sm:h-8" />
            </div>
            <Skeleton className="h-4 w-24" />
          </div>
          <div className="no-scrollbar mt-5 flex gap-3 overflow-hidden sm:mt-8 md:grid md:grid-cols-4 md:gap-4 lg:grid-cols-7">
            {Array.from({ length: 7 }).map((_, idx) => (
              <div
                key={idx}
                className="flex w-[84px] shrink-0 flex-col items-center md:w-auto"
              >
                <Skeleton className="aspect-square w-full rounded-xl md:rounded-none" />
                <Skeleton className="mt-2 h-3.5 w-14" />
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Featured Collections Skeleton */}
      <section className="border-y border-border-subtle bg-bg-secondary/40 py-12 sm:py-16">
        <Container>
          <div className="mx-auto max-w-xl text-center">
            <Skeleton className="mx-auto h-3 w-28" />
            <Skeleton className="mx-auto mt-2 h-8 w-56" />
          </div>
          <div className="mt-8 flex gap-4 overflow-hidden md:grid md:grid-cols-3 md:gap-6">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="w-[78vw] max-w-[300px] shrink-0 border border-border-subtle bg-surface md:w-auto md:max-w-none"
              >
                <Skeleton className="aspect-[4/3] w-full" />
                <div className="p-5">
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="mt-2 h-6 w-40" />
                  <Skeleton className="mt-2 h-4 w-full" />
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Product Showcase Carousel/Grid Skeleton */}
      <section className="py-10 sm:py-16 lg:py-20">
        <Container>
          <div className="flex items-end justify-between gap-4">
            <div>
              <Skeleton className="h-3 w-24" />
              <Skeleton className="mt-2 h-7 w-44 sm:h-8" />
            </div>
            <Skeleton className="h-4 w-28" />
          </div>
          <div className="no-scrollbar mt-6 flex gap-3 overflow-hidden sm:mt-8 md:grid md:grid-cols-3 md:gap-5 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="w-[44vw] min-w-[152px] max-w-[188px] shrink-0 md:w-auto md:min-w-0 md:max-w-none"
              >
                <ProductCardSkeleton />
              </div>
            ))}
          </div>
        </Container>
      </section>
    </main>
  );
}

export function CatalogPageSkeleton() {
  return (
    <main className="flex-1 pb-16" aria-busy="true" aria-label="Loading catalogue">
      <Container>
        <div className="py-4">
          <Skeleton className="h-4 w-44" />
        </div>

        <div className="border-b border-border-subtle pb-8 pt-2">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="mt-2 h-9 w-64" />
          <Skeleton className="mt-2.5 h-4 w-full max-w-xl" />
        </div>

        <div className="mt-8 lg:grid lg:grid-cols-12 lg:gap-8">
          <aside className="hidden space-y-6 lg:col-span-3 lg:block">
            <Skeleton className="h-52 w-full" />
            <Skeleton className="h-40 w-full" />
          </aside>

          <div className="lg:col-span-9">
            <div className="mb-6 flex items-center justify-between gap-4 border-b border-border-subtle pb-4">
              <Skeleton className="h-4 w-36" />
              <Skeleton className="h-9 w-40" />
            </div>

            <div className="grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <ProductCardSkeleton key={idx} />
              ))}
            </div>
          </div>
        </div>
      </Container>
    </main>
  );
}

export function CollectionsIndexSkeleton() {
  return (
    <main className="flex-1 pb-16" aria-busy="true" aria-label="Loading collections">
      <Container>
        <div className="py-4">
          <Skeleton className="h-4 w-36" />
        </div>

        <div className="border-b border-border-subtle pb-8 pt-2">
          <Skeleton className="h-3 w-28" />
          <Skeleton className="mt-2 h-9 w-56" />
          <Skeleton className="mt-2.5 h-4 w-full max-w-lg" />
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="border border-border-subtle bg-surface"
            >
              <Skeleton className="aspect-[4/3] w-full" />
              <div className="p-5">
                <Skeleton className="h-6 w-36" />
                <Skeleton className="mt-2 h-4 w-full" />
                <Skeleton className="mt-1 h-4 w-2/3" />
              </div>
            </div>
          ))}
        </div>
      </Container>
    </main>
  );
}

export function ProductDetailSkeleton() {
  return (
    <main className="flex-1 pb-16" aria-busy="true" aria-label="Loading product">
      <Container>
        <div className="py-4">
          <Skeleton className="h-4 w-60" />
        </div>

        <div className="mx-auto grid w-full max-w-[1030px] grid-cols-1 gap-6 pt-2 md:grid-cols-[minmax(0,588fr)_minmax(0,660fr)] md:items-start md:gap-[clamp(24px,5vw,72px)]">
          <div>
            <Skeleton className="aspect-square w-full" />
            <div className="mt-3 grid grid-cols-4 gap-3">
              {Array.from({ length: 4 }).map((_, idx) => (
                <Skeleton key={idx} className="aspect-square w-full" />
              ))}
            </div>
          </div>

          <div>
            <Skeleton className="h-3 w-28" />
            <Skeleton className="mt-3 h-9 w-4/5" />
            <Skeleton className="mt-4 h-7 w-36" />
            <Skeleton className="mt-6 h-20 w-full" />
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Skeleton className="h-12 flex-1" />
              <Skeleton className="h-12 w-32" />
            </div>
            <Skeleton className="mt-8 h-44 w-full" />
          </div>
        </div>
      </Container>
    </main>
  );
}

export function AdminPageSkeleton() {
  return (
    <div className="space-y-6 p-4 sm:p-6" aria-busy="true" aria-label="Loading admin panel">
      <div className="flex items-center justify-between gap-4">
        <div>
          <Skeleton className="h-7 w-48" />
          <Skeleton className="mt-2 h-4 w-72" />
        </div>
        <Skeleton className="h-10 w-32" />
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <Skeleton key={idx} className="h-28 w-full" />
        ))}
      </div>

      <Skeleton className="h-80 w-full" />
    </div>
  );
}
