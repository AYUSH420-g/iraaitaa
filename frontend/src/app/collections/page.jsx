import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, Gem } from "lucide-react";
import Container from "@/components/ui/Container";
import OptimizedImage from "@/components/ui/OptimizedImage";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import SectionHeading from "@/components/ui/SectionHeading";
import Skeleton from "@/components/ui/Skeleton";
import JsonLd from "@/components/seo/JsonLd";
import { getNavigationCategories } from "@/services/categoryService";
import { featuredCollectionsData } from "@/data/collections";
import { ROUTES } from "@/config/routes";
import { buildBreadcrumbSchema, buildPageMetadata } from "@/utils/seo";

export const metadata = buildPageMetadata({
  title: "Collections",
  description:
    "Explore Iraaitaa jewellery collections — anti-tarnish earrings, neckpieces, rings, bracelets, and kadas alongside Navratri oxidised earrings and choker sets.",
  canonical: ROUTES.COLLECTIONS,
  keywords: [
    "Iraaitaa jewellery collections",
    "anti-tarnish earrings neckpieces rings kada",
    "Navratri oxidised jewellery collection",
    "everyday luxury collections India",
  ],
});

async function CollectionsCategoriesGrid() {
  const categories = await getNavigationCategories();

  return (
    <section className="mt-10" aria-label="Jewellery categories">
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((category) => (
          <div
            key={category.id}
            className="flex flex-col border border-border-subtle bg-surface"
          >
            <Link
              href={ROUTES.CATEGORY(category.slug)}
              className="group relative aspect-[4/3] w-full overflow-hidden bg-bg-secondary"
            >
              {category.image ? (
                <OptimizedImage
                  src={category.image}
                  alt={category.imageAlt || category.name}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-gold-text transition-transform duration-500 group-hover:scale-[1.03]">
                  <Gem className="h-8 w-8" aria-hidden="true" />
                  <span className="font-serif text-lg text-ink">
                    {category.name}
                  </span>
                </div>
              )}
            </Link>
            <div className="flex flex-1 flex-col justify-between p-6">
              <div>
                <h2 className="font-serif text-2xl font-normal text-ink">
                  <Link
                    href={ROUTES.CATEGORY(category.slug)}
                    className="hover:text-gold-text"
                  >
                    {category.name}
                  </Link>
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {category.description}
                </p>

                {category.subcategories?.length ? (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {category.subcategories.map((sub) => (
                      <Link
                        key={sub.id}
                        href={ROUTES.SUBCATEGORY(category.slug, sub.slug)}
                        className="border border-border-subtle bg-bg-primary px-2.5 py-1 text-xs text-ink transition-colors hover:border-ink"
                      >
                        {sub.name}
                      </Link>
                    ))}
                  </div>
                ) : null}
              </div>

              <Link
                href={ROUTES.CATEGORY(category.slug)}
                className="mt-6 inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-ink underline underline-offset-4 hover:text-gold-text"
              >
                Explore {category.name}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default function CollectionsPage() {
  const breadcrumbSchema = buildBreadcrumbSchema([
    { label: "Collections", href: ROUTES.COLLECTIONS },
  ]);

  return (
    <>
      <JsonLd data={breadcrumbSchema} />
      <main className="flex-1 pb-16">
      <Container>
        <Breadcrumbs items={[{ label: "Collections" }]} />

        <header className="border-b border-border-subtle pb-8 pt-2">
          <p className="text-xs font-medium uppercase tracking-[0.22em] text-gold-text">
            Atelier Archive
          </p>
          <h1 className="mt-2 font-serif text-3xl font-normal text-ink sm:text-4xl">
            Jewellery Collections &amp; Categories
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
            Browse every signature category and style crafted in our atelier.
          </p>
        </header>

        <Suspense
          fallback={
            <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <Skeleton key={idx} className="aspect-[4/3] w-full" />
              ))}
            </div>
          }
        >
          <CollectionsCategoriesGrid />
        </Suspense>

        {/* Curated Edits */}
        <section className="mt-16 border-t border-border-subtle pt-14">
          <SectionHeading
            align="left"
            eyebrow="Curated Edits"
            title="Shop by Metal & Occasion"
          />
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {featuredCollectionsData.map((col) => (
              <Link
                key={col.id}
                href={col.href}
                className="group border border-border-subtle bg-bg-secondary/50 p-6 transition-colors hover:border-ink"
              >
                <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-gold-text">
                  {col.tag}
                </p>
                <h3 className="mt-2 font-serif text-xl text-ink">
                  {col.title}
                </h3>
                <p className="mt-2 text-sm text-muted">{col.subtitle}</p>
              </Link>
            ))}
          </div>
        </section>
      </Container>
    </main>
    </>
  );
}
