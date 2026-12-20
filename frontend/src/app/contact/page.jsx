import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import Container from "@/components/ui/Container";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import WhatsAppConsentButton from "@/components/ui/WhatsAppConsentButton";
import JsonLd from "@/components/seo/JsonLd";
import { buildWhatsAppEnquiryUrl, siteConfig } from "@/config/site";
import { ROUTES } from "@/config/routes";
import {
  buildBreadcrumbSchema,
  buildPageMetadata,
  toAbsoluteUrl,
} from "@/utils/seo";

export const metadata = buildPageMetadata({
  title: "Contact Us",
  description: `Reach ${siteConfig.brand.name} concierge via WhatsApp, phone, or email for anti-tarnish fine jewellery enquiries and atelier appointments.`,
  canonical: ROUTES.CONTACT,
  keywords: [
    "Contact Iraaitaa",
    "Iraaitaa WhatsApp concierge",
    "jewellery boutique Navrangpura Ahmedabad",
  ],
});

export default function ContactPage() {
  const breadcrumbSchema = buildBreadcrumbSchema([
    { label: "Contact Us", href: ROUTES.CONTACT },
  ]);
  const contactSchema = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: `Contact ${siteConfig.brand.name}`,
    url: toAbsoluteUrl(ROUTES.CONTACT),
  };

  return (
    <>
      <JsonLd data={breadcrumbSchema} />
      <JsonLd data={contactSchema} />
      <main className="flex-1 pb-16">
      <Container>
        <Breadcrumbs items={[{ label: "Contact Us" }]} />

        <header className="border-b border-border-subtle pb-8 pt-2">
          <p className="text-xs font-medium uppercase tracking-[0.22em] text-gold-text">
            Atelier Concierge
          </p>
          <h1 className="mt-2 font-serif text-3xl font-normal text-ink sm:text-4xl">
            Get in Touch
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
            Our specialists are available to assist with product specifications,
            ring sizing, gifting recommendations, and custom enquiries.
          </p>
        </header>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          <div className="border border-border-subtle bg-surface p-6">
            <MapPin className="h-5 w-5 text-gold-text" aria-hidden="true" />
            <h2 className="mt-4 font-serif text-lg text-ink">Atelier Location</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Based in {siteConfig.contact.address}
            </p>
          </div>

          <div className="border border-border-subtle bg-surface p-6">
            <Phone className="h-5 w-5 text-gold-text" aria-hidden="true" />
            <h2 className="mt-4 font-serif text-lg text-ink">Telephone</h2>
            <p className="mt-2 text-sm text-muted">
              <a
                href={`tel:${siteConfig.contact.phone.replace(/\s+/g, "")}`}
                className="hover:text-ink hover:underline underline-offset-4"
              >
                {siteConfig.contact.phone}
              </a>
            </p>
          </div>

          <div className="border border-border-subtle bg-surface p-6">
            <Mail className="h-5 w-5 text-gold-text" aria-hidden="true" />
            <h2 className="mt-4 font-serif text-lg text-ink">Email</h2>
            <p className="mt-2 text-sm text-muted">
              <a
                href={`mailto:${siteConfig.contact.email}`}
                className="break-all hover:text-ink hover:underline underline-offset-4"
              >
                {siteConfig.contact.email}
              </a>
            </p>
          </div>

          <div className="border border-border-subtle bg-surface p-6">
            <Clock className="h-5 w-5 text-gold-text" aria-hidden="true" />
            <h2 className="mt-4 font-serif text-lg text-ink">Concierge Hours</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {siteConfig.contact.hours}
            </p>
          </div>
        </div>

        <section className="mt-10 border border-border-strong bg-bg-secondary/55 p-8 sm:p-10">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div>
              <h2 className="font-serif text-2xl text-ink">
                Direct WhatsApp Jewellery Enquiry
              </h2>
              <p className="mt-2 max-w-xl text-sm text-muted">
                Share the piece name or SKU you are interested in for immediate
                concierge assistance.
              </p>
            </div>
            <WhatsAppConsentButton
              href={buildWhatsAppEnquiryUrl()}
              className="inline-flex min-h-11 shrink-0 items-center gap-2 border border-ink bg-ink px-6 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-bg-primary transition-colors hover:border-gold hover:bg-gold hover:text-ink"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Message on WhatsApp
            </WhatsAppConsentButton>
          </div>
        </section>
      </Container>
    </main>
    </>
  );
}
