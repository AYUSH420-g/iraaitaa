import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import ProductCard from "@/components/products/ProductCard";

export default function ProductShowcaseSection({
  id,
  eyebrow,
  title,
  subtitle,
  products = [],
  viewAllHref,
  viewAllLabel = "View All",
  className = "",
}) {
  if (!products.length) return null;

  return (
    <section className={`py-10 sm:py-16 lg:py-20 ${className}`} aria-labelledby={id}>
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-3 sm:gap-4">
          <SectionHeading
            align="left"
            eyebrow={eyebrow}
            title={title}
            subtitle={subtitle}
          />
          {viewAllHref ? (
            <Link
              href={viewAllHref}
              className="inline-flex shrink-0 items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-ink underline underline-offset-4 hover:text-gold-text"
            >
              {viewAllLabel}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          ) : null}
        </div>

        {/* GIVA-inspired 2-card + peek horizontal carousel on mobile; grid on tablet/desktop */}
        <div
          id={id}
          className="no-scrollbar mt-6 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 sm:mt-8 md:grid md:grid-cols-3 md:gap-5 md:overflow-visible md:pb-0 lg:grid-cols-4"
        >
          {products.map((product) => (
            <div
              key={product.id}
              className="w-[44vw] min-w-[152px] max-w-[188px] shrink-0 snap-start md:w-auto md:min-w-0 md:max-w-none"
            >
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
