import Image from "next/image";
import Link from "next/link";
import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import { ROUTES } from "@/config/routes";

export default function CategoryShowcase({ categories = [] }) {
  if (!categories.length) return null;

  return (
    <section className="py-12 sm:py-16" aria-labelledby="shop-by-category-title">
      <Container>
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <SectionHeading
            align="left"
            eyebrow="Curated Silhouettes"
            title="Shop by Category"
          />
          <Link
            href={ROUTES.COLLECTIONS}
            className="text-xs font-medium uppercase tracking-[0.14em] text-ink underline underline-offset-4 hover:text-gold-text"
          >
            All Collections
          </Link>
        </div>

        {/* GIVA-inspired quick-tap discovery tiles: 2 cols mobile, 4 tablet, 7 desktop */}
        <div
          id="shop-by-category-title"
          className="mt-8 grid grid-cols-2 gap-3.5 sm:grid-cols-4 lg:grid-cols-7 lg:gap-4"
        >
          {categories.map((category) => (
            <Link
              key={category.id}
              href={ROUTES.CATEGORY(category.slug)}
              className="group flex flex-col items-center border border-border-subtle bg-surface p-2.5 text-center transition-colors hover:border-ink"
            >
              <div className="relative aspect-square w-full overflow-hidden bg-bg-secondary">
                <Image
                  src={category.image}
                  alt={category.name}
                  fill
                  sizes="(max-width: 640px) 44vw, (max-width: 1024px) 22vw, 14vw"
                  unoptimized={category.image?.startsWith("/uploads/")}
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <span className="mt-2.5 text-xs font-medium tracking-[0.06em] text-ink group-hover:text-gold-text sm:text-sm">
                {category.name}
              </span>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}
