import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";

export default function FeaturedCollections({
  collections = [],
  priceEdits = [],
}) {
  if (!collections.length) return null;

  return (
    <section
      className="border-y border-border-subtle bg-bg-secondary/50 py-14 sm:py-20"
      aria-labelledby="featured-collections-heading"
    >
      <Container>
        <SectionHeading
          eyebrow="Signature Edits"
          title="Featured Collections"
          subtitle="Thoughtfully curated jewellery edits spanning everyday 18K essentials, 925 sterling silver, and bridal heirlooms."
        />

        <div
          id="featured-collections-heading"
          className="no-scrollbar mt-7 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 sm:mt-10 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:pb-0"
        >
          {collections.map((collection) => (
            <Link
              key={collection.id}
              href={collection.href}
              className="group flex w-[78vw] max-w-[300px] shrink-0 snap-start flex-col border border-border-subtle bg-surface transition-colors hover:border-ink md:w-auto md:max-w-none"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-bg-secondary">
                <Image
                  src={collection.image}
                  alt={collection.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-gold-text">
                    {collection.tag}
                  </p>
                  <h3 className="mt-2 font-serif text-2xl font-normal text-ink">
                    {collection.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {collection.subtitle}
                  </p>
                </div>

                <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-ink group-hover:text-gold-text">
                  Explore Edit
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </div>
            </Link>
          ))}
        </div>

        {/* GIVA-inspired Shop by Price strip */}
        {priceEdits.length ? (
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <span className="mr-2 text-xs font-medium uppercase tracking-[0.16em] text-muted">
              Shop by Budget:
            </span>
            {priceEdits.map((tier) => (
              <Link
                key={tier.label}
                href={tier.href}
                className="border border-border-strong bg-surface px-4 py-2 text-xs font-medium uppercase tracking-[0.12em] text-ink transition-colors hover:border-ink hover:bg-ink hover:text-bg-primary"
              >
                {tier.label}
              </Link>
            ))}
          </div>
        ) : null}
      </Container>
    </section>
  );
}
