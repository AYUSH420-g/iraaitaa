import Container from "@/components/ui/Container";
import Button from "@/components/ui/Button";
import OptimizedImage from "@/components/ui/OptimizedImage";
import { ROUTES } from "@/config/routes";

export default function BrandStorySection() {
  return (
    <section
      className="border-y border-border-subtle bg-bg-secondary/45 py-5 sm:py-7 lg:py-9"
      aria-labelledby="brand-story-heading"
    >
      <Container>
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <div className="relative aspect-[16/10] w-full overflow-hidden border border-border-subtle bg-bg-secondary">
              <OptimizedImage
                src="/images/brand-story-atelier.jpg"
                alt="Master goldsmith crafting a delicate 22K gold ring at a jeweller's bench"
                fill
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-5">
            <p className="text-xs font-medium italic uppercase tracking-[0.18em] text-gold-text">
              The story behind Iraaitaa.
            </p>
            <h2
              id="brand-story-heading"
              className="mt-3 font-serif text-3xl font-normal leading-tight text-ink sm:text-4xl"
            >
              Two Friends. One Dream. A Little Sparkle.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
              Some beautiful things begin with a conversation. Ours began with
              a friendship. Between endless cups of chai, late-night
              conversations, shared dreams, and a love for all things jewellery,
              two friends discovered a vision that would eventually become
              Iraaitaa.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
              Our collection brings together timeless elegance and modern
              design, with anti-tarnish jewellery made to complement the
              beautiful rhythm of everyday life.
            </p>
            <p className="mt-3 font-serif text-sm font-medium text-ink sm:text-base">
              Iraaitaa — Made for Every Day. Meant for Every You.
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
