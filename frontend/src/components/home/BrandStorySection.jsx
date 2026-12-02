import Image from "next/image";
import Container from "@/components/ui/Container";
import Button from "@/components/ui/Button";
import { ROUTES } from "@/config/routes";

export default function BrandStorySection() {
  return (
    <section
      className="border-y border-border-subtle bg-bg-secondary/45 py-14 sm:py-20"
      aria-labelledby="brand-story-heading"
    >
      <Container>
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <div className="relative aspect-[16/10] w-full overflow-hidden border border-border-subtle bg-bg-secondary">
              <Image
                src="/images/brand-story-atelier.jpg"
                alt="Master goldsmith crafting a delicate 22K gold ring at a jeweller's bench"
                fill
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-5">
            <p className="text-xs font-medium uppercase tracking-[0.22em] text-gold-text">
              Our Craftsmanship
            </p>
            <h2
              id="brand-story-heading"
              className="mt-3 font-serif text-3xl font-normal leading-tight text-ink sm:text-4xl"
            >
              Rooted in Indian Craft, Refined for Modern Wear
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
              Every Iraaitaa silhouette begins at the workbench—balancing
              traditional hand-engraving and delicate prong setting with
              lightweight ergonomics designed for effortless all-day wear.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
              We publish exact metal purity, weight, and stone specifications
              across our catalogue so you can explore each piece with clarity.
            </p>
            <div className="mt-7">
              <Button href={ROUTES.ABOUT} variant="secondary" size="md">
                Read Our Story
              </Button>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
