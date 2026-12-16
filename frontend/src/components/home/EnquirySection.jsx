import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import Container from "@/components/ui/Container";
import Button from "@/components/ui/Button";
import WhatsAppConsentButton from "@/components/ui/WhatsAppConsentButton";
import { buildWhatsAppEnquiryUrl, siteConfig } from "@/config/site";
import { ROUTES } from "@/config/routes";

export default function EnquirySection() {
  return (
    <section
      className="bg-bg-secondary/60 py-5 sm:py-7 lg:py-8"
      aria-labelledby="enquiry-section-heading"
    >
      <Container>
        <div className="border border-border-strong bg-surface px-5 py-7 sm:px-10 sm:py-10">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-xs font-medium uppercase tracking-[0.22em] text-gold-text">
                Personal Concierge
              </p>
              <h2
                id="enquiry-section-heading"
                className="mt-2 font-serif text-3xl font-normal text-ink sm:text-4xl"
              >
                Questions About Sizing, Purity, or Gifting?
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
                Connect directly with our jewellery specialists for piece
                availability, ring sizing guidance, or curated gifting
                recommendations.
              </p>
              <div className="mt-5 flex flex-wrap gap-5 text-sm text-muted">
                <span className="inline-flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-gold-text" aria-hidden="true" />
                  <span>Based in {siteConfig.contact.address}</span>
                </span>
                <a
                  href={`tel:${siteConfig.contact.phone.replace(/\s+/g, "")}`}
                  className="inline-flex items-center gap-2 hover:text-ink"
                >
                  <Phone className="h-4 w-4 text-gold-text" aria-hidden="true" />
                  <span>{siteConfig.contact.phone}</span>
                </a>
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  className="inline-flex items-center gap-2 hover:text-ink"
                >
                  <Mail className="h-4 w-4 text-gold-text" aria-hidden="true" />
                  <span>{siteConfig.contact.email}</span>
                </a>
              </div>
            </div>

            <div className="flex flex-wrap gap-3.5 lg:col-span-5 lg:justify-end">
              <WhatsAppConsentButton
                href={buildWhatsAppEnquiryUrl()}
                className="inline-flex min-h-11 items-center justify-center gap-2 border border-ink bg-ink px-6 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-bg-primary transition-colors hover:border-gold hover:bg-gold hover:text-ink"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                Enquire on WhatsApp
              </WhatsAppConsentButton>
              <Button href={ROUTES.CONTACT} variant="secondary" size="md">
                Visit Contact Page
              </Button>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
