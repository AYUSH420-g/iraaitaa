import Image from "next/image";
import Container from "@/components/ui/Container";
import Button from "@/components/ui/Button";
import WhatsAppConsentButton from "@/components/ui/WhatsAppConsentButton";
import { buildWhatsAppEnquiryUrl } from "@/config/site";
import { ROUTES } from "@/config/routes";

export default function PromoBanner() {
  return (
    <section
      className="border-y border-border-subtle bg-ink text-bg-primary"
      aria-labelledby="promo-banner-heading"
    >
      <Container className="py-12 sm:py-16">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <p className="text-xs font-medium uppercase tracking-[0.24em] text-gold">
              The Bridal &amp; Heirloom Suite
            </p>
            <h2
              id="promo-banner-heading"
              className="mt-3 font-serif text-3xl font-normal leading-tight text-surface sm:text-4xl"
            >
              Handcrafted 22K Bridal Chokers &amp; Bespoke Consultation
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-bg-secondary/90 sm:text-base">
              Book a personal styling walkthrough with our jewellery specialists
              to compare proportions, metal finishes, and custom sizing before
              your celebration.
            </p>
            <div className="mt-8 flex flex-wrap gap-3.5">
              <Button
                href={ROUTES.CATEGORY("jewellery-sets")}
                variant="gold"
                size="md"
              >
                Explore Bridal Sets
              </Button>
              <WhatsAppConsentButton
                href={buildWhatsAppEnquiryUrl(
                  "Hello, I would like to book a personal bridal jewellery consultation."
                )}
                className="inline-flex min-h-11 items-center justify-center border border-surface/50 px-6 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-surface transition-colors hover:border-surface hover:bg-surface hover:text-ink"
              >
                Consult on WhatsApp
              </WhatsAppConsentButton>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative aspect-[4/3] w-full overflow-hidden border border-surface/15 bg-bg-secondary/10">
              <Image
                src="/images/cat-sets.jpg"
                alt="Handcrafted 22K gold bridal choker and matching pearl-drop jhumkas"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
