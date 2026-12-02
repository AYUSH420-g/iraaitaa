import Image from "next/image";
import Container from "@/components/ui/Container";
import Button from "@/components/ui/Button";
import { ROUTES } from "@/config/routes";

export default function HeroSection() {
  return (
    <section
      aria-label="Featured jewellery campaign"
      className="relative overflow-hidden border-b border-border-subtle bg-bg-secondary"
    >
      <div className="relative min-h-[460px] w-full sm:min-h-[540px] lg:min-h-[620px]">
        <Image
          src="/images/hero-main.jpg"
          alt="Handcrafted 18K gold diamond layered necklaces and solitaire ring worn against cream silk"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-ink/70 via-ink/35 to-transparent"
        />

        <Container className="relative z-10 flex min-h-[460px] items-center py-14 sm:min-h-[540px] lg:min-h-[620px]">
          <div className="max-w-xl text-surface">
            <p className="text-xs font-medium uppercase tracking-[0.26em] text-bg-secondary">
              The Fine Jewellery Atelier
            </p>
            <h1 className="mt-4 font-serif text-4xl font-normal leading-[1.12] text-surface sm:text-5xl lg:text-6xl">
              Quiet Luxury, Crafted for Every Moment
            </h1>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-bg-primary/90 sm:text-base">
              Discover 18K and 22K gold silhouettes alongside luminous 925
              sterling silver pieces designed with enduring proportions.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Button href={ROUTES.PRODUCTS} variant="gold" size="lg">
                Explore All Pieces
              </Button>
              <Button
                href={ROUTES.COLLECTIONS}
                variant="secondary"
                size="lg"
                className="border-surface bg-surface/10 text-surface hover:border-surface hover:bg-surface hover:text-ink"
              >
                View Collections
              </Button>
            </div>
          </div>
        </Container>
      </div>
    </section>
  );
}
