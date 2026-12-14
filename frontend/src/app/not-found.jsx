import Link from "next/link";
import { ArrowLeft, Compass, MapPin, MessageCircle, Search } from "lucide-react";
import Container from "@/components/ui/Container";
import Button from "@/components/ui/Button";
import WhatsAppConsentButton from "@/components/ui/WhatsAppConsentButton";
import { buildWhatsAppEnquiryUrl, siteConfig } from "@/config/site";
import { ROUTES } from "@/config/routes";

export const metadata = {
  title: "404 — Page Not Found",
  description: `The page you are looking for could not be found on ${siteConfig.brand.name}. Explore our fine jewellery collections or return to the storefront.`,
  robots: { index: false, follow: false },
};

const QUICK_DESTINATIONS = [
  { label: "All Jewellery", href: ROUTES.PRODUCTS },
  { label: "Collections", href: ROUTES.COLLECTIONS },
  { label: "Search Catalogue", href: ROUTES.SEARCH, icon: Search },
  { label: "About Us", href: ROUTES.ABOUT },
  { label: "Contact Us", href: ROUTES.CONTACT },
];

export default function NotFound() {
  const whatsappUrl = buildWhatsAppEnquiryUrl(
    `Hello ${siteConfig.brand.name}, I visited a broken link on your website and would like help finding a jewellery piece.`
  );

  return (
    <main className="flex flex-1 items-center py-14 sm:py-20">
      <Container>
        <section
          aria-labelledby="not-found-heading"
          className="mx-auto max-w-2xl border border-border-subtle bg-surface px-6 py-12 text-center sm:px-14 sm:py-16"
        >
          <p className="text-xs font-medium uppercase tracking-[0.24em] text-gold-text">
            {siteConfig.brand.name} &middot; {siteConfig.brand.tagline}
          </p>

          <p
            aria-hidden="true"
            className="mt-5 font-serif text-6xl font-normal tracking-tight text-ink sm:text-7xl"
          >
            404
          </p>

          <div
            aria-hidden="true"
            className="mx-auto mt-4 h-px w-14 bg-gold"
          />

          <h1
            id="not-found-heading"
            className="mt-5 font-serif text-2xl font-normal text-ink sm:text-4xl"
          >
            This Page Could Not Be Found
          </h1>

          <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-muted sm:text-base">
            The URL you clicked may be incomplete or outdated, or the jewellery
            piece you are looking for has moved from our current showcase.
          </p>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row sm:flex-wrap">
            <Button href={ROUTES.HOME} variant="primary" size="md">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Return to Storefront
            </Button>
            <Button href={ROUTES.COLLECTIONS} variant="secondary" size="md">
              <Compass className="h-4 w-4" aria-hidden="true" />
              Browse Collections
            </Button>
          </div>

          <nav
            aria-label="Helpful storefront links"
            className="mt-10 border-t border-border-subtle pt-7"
          >
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-muted">
              Explore {siteConfig.brand.name}
            </p>
            <ul className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
              {QUICK_DESTINATIONS.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="inline-flex items-center gap-1.5 border border-border-subtle bg-bg-primary px-3.5 py-2 text-xs font-medium uppercase tracking-[0.12em] text-ink transition-colors hover:border-ink hover:bg-bg-secondary"
                    >
                      {Icon ? (
                        <Icon className="h-3.5 w-3.5 text-gold-text" aria-hidden="true" />
                      ) : null}
                      <span>{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-border-subtle pt-6 text-xs text-muted sm:flex-row">
            <p className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-gold-text" aria-hidden="true" />
              <span>
                {siteConfig.brand.name} &middot; Based in{" "}
                {siteConfig.contact.address}
              </span>
            </p>
            <WhatsAppConsentButton
              href={whatsappUrl}
              className="inline-flex items-center gap-1.5 font-medium text-ink underline underline-offset-4 transition-colors hover:text-gold-text"
            >
              <MessageCircle className="h-3.5 w-3.5 text-gold-text" aria-hidden="true" />
              <span>Need help? Ask Concierge</span>
            </WhatsAppConsentButton>
          </div>
        </section>
      </Container>
    </main>
  );
}
