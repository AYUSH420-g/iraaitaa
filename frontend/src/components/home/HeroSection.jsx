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
            <h1 className="font-serif text-3xl font-normal leading-[1.12] text-surface sm:text-5xl lg:text-6xl">
              {siteConfig.brand.tagline}
            </h1>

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
