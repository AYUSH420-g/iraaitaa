import Container from "@/components/ui/Container";
import Button from "@/components/ui/Button";
import HeroSlider from "@/components/home/HeroSlider";
import { ROUTES } from "@/config/routes";
import { siteConfig } from "@/config/site";

export default function HeroSection({ heroImages }) {
  return (
    <section
      aria-label="Featured jewellery campaign"
      className="relative overflow-hidden border-b border-border-subtle bg-bg-secondary"
    >
      <div className="relative min-h-[320px] w-full sm:min-h-[480px] lg:min-h-[600px]">
        <HeroSlider images={heroImages} />

        <Container className="pointer-events-none relative z-10 flex min-h-[320px] items-center pt-8 pb-12 sm:min-h-[480px] sm:py-14 lg:min-h-[600px]">
          <div className="pointer-events-auto max-w-xl text-surface">
            <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-bg-secondary sm:text-xs sm:tracking-[0.24em]">
              {siteConfig.brand.tagline}
            </p>
            <h1 className="mt-2 font-serif text-3xl font-normal leading-[1.12] text-surface sm:mt-4 sm:text-5xl lg:text-6xl">
              Quiet Luxury, Crafted for Every Moment
            </h1>
            <p className="mt-2.5 max-w-md text-xs leading-relaxed text-bg-primary/90 sm:mt-4 sm:text-base">
              Discover 18K and 22K gold silhouettes alongside luminous 925
              sterling silver pieces designed with enduring proportions.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-2.5 sm:mt-8 sm:gap-3.5">
              <Button
                href={ROUTES.PRODUCTS}
                variant="gold"
                size="md"
                className="sm:min-h-12 sm:px-7"
              >
                Explore All Pieces
              </Button>
              <Button
                href={ROUTES.COLLECTIONS}
                variant="secondary"
                size="md"
                className="border-surface bg-surface/10 text-surface hover:border-surface hover:bg-surface hover:text-ink sm:min-h-12 sm:px-7"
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
