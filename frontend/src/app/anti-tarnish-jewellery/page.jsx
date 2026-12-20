import { ArrowRight, Layers, ShieldCheck } from "lucide-react";
import Container from "@/components/ui/Container";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Button from "@/components/ui/Button";
import JsonLd from "@/components/seo/JsonLd";
import AntiTarnishBenefitIcon from "@/components/anti-tarnish/AntiTarnishBenefitIcon";
import {
  ANTI_TARNISH_BENEFITS,
  ANTI_TARNISH_CONTENT,
} from "@/data/antiTarnish";
import { ROUTES } from "@/config/routes";
import { buildBreadcrumbSchema, buildPageMetadata } from "@/utils/seo";

export const metadata = buildPageMetadata({
  title: "Anti-Tarnish Jewellery — Timeless Shine & Everyday Luxury",
  description:
    "Discover anti-tarnish jewellery crafted with 316L stainless steel, titanium, PVD coating and rhodium plating for long-lasting shine, water resistance, and everyday comfort.",
  canonical: ROUTES.ANTI_TARNISH,
  keywords: [
    "anti-tarnish jewellery",
    "anti-tarnish jewelry India",
    "316L stainless steel jewellery",
    "PVD coated jewellery",
    "waterproof sweat resistant jewellery",
    "Iraaitaa anti-tarnish",
  ],
});

export default function AntiTarnishJewelleryPage() {
  const breadcrumbSchema = buildBreadcrumbSchema([
    { label: "Anti-Tarnish Jewellery", href: ROUTES.ANTI_TARNISH },
  ]);
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: ANTI_TARNISH_CONTENT.whatIs.heading,
        acceptedAnswer: {
          "@type": "Answer",
          text: ANTI_TARNISH_CONTENT.whatIs.body,
        },
      },
      {
        "@type": "Question",
        name: "What materials are used in Iraaitaa anti-tarnish jewellery?",
        acceptedAnswer: {
          "@type": "Answer",
          text: ANTI_TARNISH_CONTENT.materials.body,
        },
      },
    ],
  };

  return (
    <>
      <JsonLd data={breadcrumbSchema} />
      <JsonLd data={faqSchema} />

      <main className="flex-1 pb-16">
        <Container>
          <Breadcrumbs items={[{ label: "Anti-Tarnish Jewellery" }]} />

          {/* Header */}
          <header className="border-b border-border-subtle pb-8 pt-2 sm:pb-10">
            <p className="font-serif text-sm italic tracking-[0.08em] text-gold-text sm:text-base">
              {ANTI_TARNISH_CONTENT.tagline}
            </p>
            <h1 className="mt-2 font-serif text-3xl font-normal leading-tight text-ink sm:text-5xl">
              {ANTI_TARNISH_CONTENT.title}
            </h1>
          </header>

          {/* What Is & Materials Sections */}
          <section
            className="mt-8 grid grid-cols-1 gap-6 lg:mt-10 lg:grid-cols-2 lg:gap-8"
            aria-label="About anti-tarnish jewellery"
          >
            <article className="border border-border-subtle bg-surface p-6 transition-colors duration-300 hover:border-border-strong sm:p-8">
              <div className="inline-flex h-10 w-10 items-center justify-center border border-border-subtle bg-bg-primary">
                <ShieldCheck
                  className="h-5 w-5 text-gold-text"
                  aria-hidden="true"
                />
              </div>
              <h2 className="mt-5 font-serif text-2xl font-normal text-ink sm:text-3xl">
                {ANTI_TARNISH_CONTENT.whatIs.heading}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
                {ANTI_TARNISH_CONTENT.whatIs.body}
              </p>
            </article>

            <article className="border border-border-subtle bg-surface p-6 transition-colors duration-300 hover:border-border-strong sm:p-8">
              <div className="inline-flex h-10 w-10 items-center justify-center border border-border-subtle bg-bg-primary">
                <Layers
                  className="h-5 w-5 text-gold-text"
                  aria-hidden="true"
                />
              </div>
              <h2 className="mt-5 font-serif text-2xl font-normal text-ink sm:text-3xl">
                {ANTI_TARNISH_CONTENT.materials.heading}
              </h2>
              <p className="mt-1.5 font-serif text-sm italic text-gold-text sm:text-base">
                {ANTI_TARNISH_CONTENT.materials.subheading}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
                {ANTI_TARNISH_CONTENT.materials.body}
              </p>
            </article>
          </section>

          {/* Key Benefits */}
          <section
            className="mt-12 border-t border-border-subtle pt-10 sm:mt-14 sm:pt-12"
            aria-labelledby="key-benefits-heading"
          >
            <div className="text-center">
              <p className="text-xs font-medium uppercase tracking-[0.22em] text-gold-text">
                Everyday Advantage
              </p>
              <h2
                id="key-benefits-heading"
                className="mt-2 font-serif text-3xl font-normal text-ink sm:text-4xl"
              >
                Key Benefits
              </h2>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 lg:gap-6">
              {ANTI_TARNISH_BENEFITS.map((benefit) => (
                <article
                  key={benefit.id}
                  className="group border border-border-subtle bg-surface p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-ink"
                >
                  <div className="inline-flex h-10 w-10 items-center justify-center border border-border-subtle bg-bg-primary transition-colors group-hover:border-gold">
                    <AntiTarnishBenefitIcon name={benefit.icon} />
                  </div>
                  <h3 className="mt-4 font-serif text-xl font-normal text-ink">
                    {benefit.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {benefit.description}
                  </p>
                </article>
              ))}
            </div>
          </section>

          {/* Closing Banner */}
          <section
            aria-label="Closing statement"
            className="mt-12 border border-border-subtle bg-bg-secondary/60 px-6 py-10 text-center sm:mt-14 sm:px-10 sm:py-12"
          >
            <p className="font-serif text-2xl font-medium text-ink sm:text-3xl">
              {ANTI_TARNISH_CONTENT.closingTagline}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3.5">
              <Button href={ROUTES.PRODUCTS} variant="primary" size="md">
                <span>Explore Jewellery</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button href={ROUTES.COLLECTIONS} variant="secondary" size="md">
                Browse Collections
              </Button>
            </div>
          </section>
        </Container>
      </main>
    </>
  );
}
