import Image from "next/image";
import Container from "@/components/ui/Container";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Button from "@/components/ui/Button";
import { siteConfig } from "@/config/site";
import { ROUTES } from "@/config/routes";
import { buildPageMetadata } from "@/utils/seo";

export const metadata = buildPageMetadata({
  title: "About Us — Our Story",
  description: `Our Story — Two Friends, One Dream. ${siteConfig.brand.name} was born from a beautiful friendship, a shared passion for jewelry, and a dream to make everyday luxury accessible to everyone.`,
  canonical: ROUTES.ABOUT,
  images: [
    {
      url: "/images/brand-story-atelier.jpg",
      alt: "Iraaitaa founders' craftsmanship and fine jewellery atelier",
    },
  ],
  keywords: [
    "About Iraaitaa",
    "Two Friends One Dream Iraaitaa",
    "anti-tarnish jewelry brand India",
    "everyday luxury jewelry story",
  ],
});

export default function AboutPage() {
  return (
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
            <div className="relative aspect-[16/11] w-full overflow-hidden border border-border-subtle bg-bg-secondary">
              <Image
                src="/images/brand-story-atelier.jpg"
                alt="Iraaitaa founders' craftsmanship and fine jewellery atelier"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                priority
                className="object-cover"
              />
            </div>
          </div>
        </section>
      </Container>
    </main>
  );
}
