import Image from "next/image";
import Link from "next/link";
import { Gem } from "lucide-react";
import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import { ROUTES } from "@/config/routes";

export default function CategoryShowcase({ categories = [] }) {
  if (!categories.length) return null;

  return (
    <section className="py-8 sm:py-14 lg:py-16" aria-labelledby="shop-by-category-title">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-3 sm:gap-4">
          <SectionHeading
            align="left"
            eyebrow="Curated Silhouettes"
            title="Shop by Category"
          />
          <Link
            href={ROUTES.COLLECTIONS}
            className="shrink-0 text-xs font-medium uppercase tracking-[0.14em] text-ink underline underline-offset-4 hover:text-gold-text"
          >
            All Collections
          </Link>
        </div>

        {/* GIVA-inspired horizontal category rail on mobile, clean grid on tablet/desktop */}
        <div
          id="shop-by-category-title"
          className="no-scrollbar mt-5 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 sm:mt-8 md:grid md:grid-cols-3 md:gap-4 md:overflow-visible md:pb-0 lg:grid-cols-5"
        >
          {categories.map((category) => (
            <Link
              key={category.id}
              href={ROUTES.CATEGORY(category.slug)}
              className="group flex w-[84px] shrink-0 snap-start flex-col items-center text-center md:w-auto md:border md:border-border-subtle md:bg-surface md:p-2.5 md:transition-colors md:hover:border-ink"
            >
              <div className="relative aspect-square w-full overflow-hidden rounded-xl border border-border-subtle bg-bg-secondary md:rounded-none md:border-0">
                {category.image ? (
                  <Image
                    src={category.image}
                    alt={category.name}
                    fill
                    sizes="(max-width: 768px) 96px, (max-width: 1024px) 22vw, 20vw"
                    unoptimized={category.image?.startsWith("/uploads/")}
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-gold-text transition-transform duration-300 group-hover:scale-105">
                    <Gem className="h-6 w-6" aria-hidden="true" />
                  </div>
                )}
              </div>
              <span className="mt-2 line-clamp-2 text-xs font-medium tracking-[0.04em] text-ink group-hover:text-gold-text sm:mt-2.5 sm:text-sm">
                {category.name}
              </span>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}
