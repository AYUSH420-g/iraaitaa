import Image from "next/image";
import Container from "@/components/ui/Container";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Button from "@/components/ui/Button";
import { siteConfig } from "@/config/site";
import { ROUTES } from "@/config/routes";

export const metadata = {
  title: "About Us",
  description: `Learn about ${siteConfig.brand.name}, our fine jewellery craftsmanship, transparent material specifications, and design philosophy.`,
  alternates: { canonical: ROUTES.ABOUT },
};

export default function AboutPage() {
  return (
    <main className="flex-1 pb-16">
      <Container>
        <Breadcrumbs items={[{ label: "About Us" }]} />

        <section className="grid grid-cols-1 items-center gap-10 border-b border-border-subtle py-8 lg:grid-cols-12 lg:py-12">
          <div className="lg:col-span-6">
            <p className="text-xs font-medium uppercase tracking-[0.22em] text-gold-text">
              The Atelier Story
            </p>
            <h1 className="mt-3 font-serif text-3xl font-normal leading-tight text-ink sm:text-5xl">
              Crafted with Quiet Restraint &amp; Enduring Proportions
            </h1>
            <p className="mt-5 text-sm leading-relaxed text-muted sm:text-base">
              Based in {siteConfig.contact.address}, {siteConfig.brand.name} was
              envisioned as a bridge between heritage Indian goldsmithing and
              refined everyday silhouettes. From delicate 925 sterling silver
              gifts to heirloom 22K bridal chokers, every piece is shaped to sit
              effortlessly on the skin.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
              We believe choosing fine jewellery should feel calm and
              transparent—with clear metal purity, weight, and stone details
              paired with direct personal guidance whenever you need it.
            </p>
            <div className="mt-8 flex flex-wrap gap-3.5">
              <Button href={ROUTES.PRODUCTS} variant="primary">
                Explore Jewellery
              </Button>
              <Button href={ROUTES.CONTACT} variant="secondary">
                Contact Concierge
              </Button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative aspect-[16/11] w-full overflow-hidden border border-border-subtle bg-bg-secondary">
              <Image
                src="/images/brand-story-atelier.jpg"
                alt="Jeweller shaping a fine gold ring at the workbench"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                priority
                className="object-cover"
              />
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-6 pt-12 md:grid-cols-3">
          <div className="border border-border-subtle bg-surface p-7">
            <h2 className="font-serif text-xl text-ink">
              Balanced Proportions
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-muted">
              Every ring shank, clasp, and drop length is refined for comfort
              across long celebrations and everyday wear.
            </p>
          </div>
          <div className="border border-border-subtle bg-surface p-7">
            <h2 className="font-serif text-xl text-ink">
              Transparent Specifications
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-muted">
              Metal purity, approximate gram weight, and gemstone notes are
              presented clearly on every piece page.
            </p>
          </div>
          <div className="border border-border-subtle bg-surface p-7">
            <h2 className="font-serif text-xl text-ink">
              Personal Consultation
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-muted">
              Connect directly with our specialists for sizing advice,
              availability checks, or bespoke bridal curation.
            </p>
          </div>
        </section>
      </Container>
    </main>
  );
}
