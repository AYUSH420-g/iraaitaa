import Link from "next/link";
import { ChevronDown, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import Container from "@/components/ui/Container";
import CurrentYear from "@/components/layout/CurrentYear";
import { buildWhatsAppEnquiryUrl, siteConfig } from "@/config/site";
import { ROUTES } from "@/config/routes";
import { getCategories } from "@/services/categoryService";
import { EXTERNAL_LINK_PROPS } from "@/utils/sanitize";

export default async function Footer() {
  const categories = await getCategories();

  const quickLinks = [
    { label: "All Jewellery", href: ROUTES.PRODUCTS },
    { label: "Collections", href: ROUTES.COLLECTIONS },
    { label: "Events", href: ROUTES.EVENTS },
    { label: "About Us", href: ROUTES.ABOUT },
    { label: "Contact Us", href: ROUTES.CONTACT },
    { label: "Privacy Policy", href: ROUTES.PRIVACY_POLICY },
    { label: "Terms & Conditions", href: ROUTES.TERMS },
  ];

  return (
    <footer className="border-t border-border-subtle bg-bg-secondary text-ink">
      <Container className="py-10 sm:py-16">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Column 1: Brand Identity */}
          <div className="lg:col-span-4">
            <Link href={ROUTES.HOME} className="inline-block">
              <span className="font-serif text-2xl font-medium tracking-[0.14em] text-ink uppercase">
                {siteConfig.brand.name}
              </span>
            </Link>
            <p className="mt-1 text-[11px] font-medium uppercase tracking-[0.2em] text-gold-text">
              {siteConfig.brand.tagline}
            </p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
              {siteConfig.brand.description}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              {siteConfig.social.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  {...EXTERNAL_LINK_PROPS}
                  className="border border-border-strong bg-surface px-3 py-1.5 text-xs font-medium uppercase tracking-[0.1em] text-ink transition-colors hover:border-ink"
                >
                  {item.label}
                </a>
              ))}
            </div>
          </div>

          {/* Column 2: Dynamic Categories (Accordion on mobile like GIVA) */}
          <div className="border-t border-border-subtle pt-4 sm:border-t-0 sm:pt-0 lg:col-span-2">
            <details className="group sm:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between font-sans text-xs font-semibold uppercase tracking-[0.18em] text-ink">
                <span>Categories</span>
                <ChevronDown
                  className="h-4 w-4 text-muted transition-transform group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <ul className="mt-3 space-y-2.5">
                {categories.map((category) => (
                  <li key={category.id}>
                    <Link
                      href={ROUTES.CATEGORY(category.slug)}
                      className="text-sm text-muted transition-colors hover:text-ink"
                    >
                      {category.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </details>

            <div className="hidden sm:block">
              <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-ink">
                Categories
              </h2>
              <ul className="mt-4 space-y-2.5">
                {categories.map((category) => (
                  <li key={category.id}>
                    <Link
                      href={ROUTES.CATEGORY(category.slug)}
                      className="text-sm text-muted transition-colors hover:text-ink"
                    >
                      {category.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Column 3: Quick Links (Accordion on mobile like GIVA) */}
          <div className="border-t border-border-subtle pt-4 sm:border-t-0 sm:pt-0 lg:col-span-3">
            <details className="group sm:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between font-sans text-xs font-semibold uppercase tracking-[0.18em] text-ink">
                <span>Quick Links</span>
                <ChevronDown
                  className="h-4 w-4 text-muted transition-transform group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <ul className="mt-3 space-y-2.5">
                {quickLinks.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted transition-colors hover:text-ink"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </details>

            <div className="hidden sm:block">
              <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-ink">
                Quick Links
              </h2>
              <ul className="mt-4 space-y-2.5">
                {quickLinks.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted transition-colors hover:text-ink"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Column 4: Configurable Contact & WhatsApp */}
          <div className="lg:col-span-3">
            <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-ink">
              Atelier Concierge
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-muted">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-text" aria-hidden="true" />
                <span>Based in {siteConfig.contact.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-gold-text" aria-hidden="true" />
                <a
                  href={`tel:${siteConfig.contact.phone.replace(/\s+/g, "")}`}
                  className="hover:text-ink"
                >
                  {siteConfig.contact.phone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-gold-text" aria-hidden="true" />
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  className="hover:text-ink"
                >
                  {siteConfig.contact.email}
                </a>
              </li>
            </ul>

            <a
              href={buildWhatsAppEnquiryUrl()}
              {...EXTERNAL_LINK_PROPS}
              className="mt-5 inline-flex min-h-10 items-center gap-2 border border-ink bg-ink px-4 py-2 text-xs font-medium uppercase tracking-[0.12em] text-bg-primary transition-colors hover:bg-gold hover:border-gold hover:text-ink"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              WhatsApp Concierge
            </a>
          </div>
        </div>
      </Container>

      <div className="border-t border-border-strong/60 bg-bg-primary/60">
        <Container className="flex flex-col items-center justify-between gap-2 py-5 text-xs text-muted sm:flex-row">
          <p>
            &copy; <CurrentYear /> {siteConfig.brand.name}. All rights reserved.
          </p>
          <p>{siteConfig.contact.hours}</p>
        </Container>
      </div>
    </footer>
  );
}
