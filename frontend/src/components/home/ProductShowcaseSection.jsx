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
    <section className={`py-14 sm:py-20 ${className}`} aria-labelledby={id}>
      <Container>
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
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

        <div
          id={id}
          className="mt-8 grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-3 lg:grid-cols-4"
        >
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </Container>
    </section>
  );
}
