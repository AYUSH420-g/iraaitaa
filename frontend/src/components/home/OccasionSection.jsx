import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Container from "@/components/ui/Container";
import OptimizedImage from "@/components/ui/OptimizedImage";
import SectionHeading from "@/components/ui/SectionHeading";

export default function OccasionSection({ occasions = [] }) {
  if (!occasions.length) return null;

  return (
    <section className="py-5 sm:py-7 lg:py-9" aria-labelledby="shop-by-occasion-heading">
      <Container>
        <SectionHeading
          eyebrow="Curated Moments"
          title="Shop by Occasion"
          subtitle="Discover anti-tarnish pieces tailored for office days, active routines, date nights, and festive celebrations."
        />

        <div
          id="shop-by-occasion-heading"
          className="mt-5 grid grid-cols-2 gap-3.5 sm:mt-7 sm:gap-5 lg:grid-cols-4 lg:gap-6"
        >
          {occasions.map((occasion) => (
            <Link
              key={occasion.id}
              href={occasion.href}
              className="group relative flex flex-col overflow-hidden border border-border-subtle bg-surface transition-colors hover:border-ink"
            >
              <div className="relative aspect-[3/4] w-full overflow-hidden bg-bg-secondary">
                <OptimizedImage
                  src={occasion.image}
                  alt={occasion.title}
                  fill
                  sizes="(max-width: 640px) 50vw, 25vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/20 to-transparent"
                />
                <div className="absolute right-0 bottom-0 left-0 p-4 text-surface sm:p-5">
                  <h3 className="font-serif text-lg font-normal text-surface sm:text-xl">
                    {occasion.title}
                  </h3>
                  <p className="mt-1 hidden text-xs leading-relaxed text-bg-secondary/90 sm:block">
                    {occasion.description}
                  </p>
                  <span className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-medium uppercase tracking-[0.14em] text-gold">
                    Discover
                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}
