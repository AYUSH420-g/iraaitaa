import Image from "next/image";
import Container from "@/components/ui/Container";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Button from "@/components/ui/Button";
import JsonLd from "@/components/seo/JsonLd";
import { siteConfig } from "@/config/site";
import { ROUTES } from "@/config/routes";
import {
  buildBreadcrumbSchema,
  buildPageMetadata,
  toAbsoluteUrl,
} from "@/utils/seo";

const FOUNDERS = [
  {
    name: "Mikita Patel",
    role: "Co-Founder",
    image: "/images/founder-mikita-patel.jpg",
    alt: "Mikita Patel, Co-Founder of Iraaitaa",
  },
  {
    name: "Virali Shah",
    role: "Co-Founder",
    image: "/images/founder-virali-shah.jpg",
    alt: "Virali Shah, Co-Founder of Iraaitaa",
  },
];

export const metadata = buildPageMetadata({
  title: "About Us — Our Story",
  description: `Our Story — Two Friends, One Dream. ${siteConfig.brand.name} was born from a beautiful friendship, a shared passion for jewelry, and a dream to make everyday luxury accessible to everyone.`,
  canonical: ROUTES.ABOUT,
  images: FOUNDERS.map(({ image, alt }) => ({ url: image, alt })),
  keywords: [
    "About Iraaitaa",
    "Two Friends One Dream Iraaitaa",
    "anti-tarnish jewelry brand India",
    "everyday luxury jewelry story",
    "Mikita Patel",
    "Virali Shah",
  ],
});

export default function AboutPage() {
  const breadcrumbSchema = buildBreadcrumbSchema([
    { label: "About Us", href: ROUTES.ABOUT },
  ]);
  const aboutSchema = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: `About Us — Our Story | ${siteConfig.brand.name}`,
    url: toAbsoluteUrl(ROUTES.ABOUT),
    description: `Our Story — Two Friends, One Dream. ${siteConfig.brand.name} was born from a beautiful friendship, a shared passion for jewelry, and a dream to make everyday luxury accessible to everyone.`,
  };

  return (
    <>
      <JsonLd data={breadcrumbSchema} />
      <JsonLd data={aboutSchema} />
      <main className="flex-1 pb-16">
      <Container>
        <Breadcrumbs items={[{ label: "About Us" }]} />

        {/* Our Story Section */}
        <section className="grid grid-cols-1 items-center gap-10 border-b border-border-subtle py-8 lg:grid-cols-12 lg:py-12">
          <div className="lg:col-span-6">
            <h1 className="font-serif text-3xl font-normal leading-tight text-ink sm:text-5xl">
              Our Story — Two Friends, One Dream
            </h1>

            <div className="mt-6 space-y-4 text-sm leading-relaxed text-muted sm:text-base">
              <p>
                Iraaitaa was born from a beautiful friendship, a shared passion
                for jewelry, and a dream to make everyday luxury accessible to
                everyone.
              </p>
              <p>
                Tired of jewelry that lost its shine too soon, we set out to
                create something different — timeless, high-quality,
                anti-tarnish jewelry that blends elegance with affordability.
              </p>
              <p>
                What began over endless cups of chai has become a brand built on
                passion, creativity, and a love for the little things that make
                life beautiful.
              </p>
              <p>
                At Iraaitaa, we believe jewelry isn&apos;t just something you
                wear — it&apos;s an expression of who you are.
              </p>
              <p className="pt-2 font-serif text-lg font-medium text-ink sm:text-xl">
                Made with love. Designed for every day. Inspired by you.
              </p>
            </div>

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
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              {FOUNDERS.map((founder) => (
                <figure
                  key={founder.name}
                  className="group overflow-hidden border border-border-subtle bg-surface"
                >
                  <div className="relative aspect-[4/5] w-full overflow-hidden bg-bg-secondary">
                    <Image
                      src={founder.image}
                      alt={founder.alt}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      priority
                      className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.02]"
                    />
                  </div>
                  <figcaption className="border-t border-border-subtle px-4 py-3.5 text-center">
                    <p className="font-serif text-lg font-medium text-ink">
                      {founder.name}
                    </p>
                    <p className="mt-0.5 text-[11px] font-medium uppercase tracking-[0.16em] text-gold-text">
                      {founder.role}
                    </p>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      </Container>
    </main>
    </>
  );
}
