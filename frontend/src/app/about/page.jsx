import Image from "next/image";
import Container from "@/components/ui/Container";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Button from "@/components/ui/Button";
import { siteConfig } from "@/config/site";
import { ROUTES } from "@/config/routes";

export const metadata = {
  title: "About Us",
  description: `Two Friends. One Dream. A Little Sparkle. The story behind ${siteConfig.brand.name} — anti-tarnish, everyday jewellery made for every day and meant for every you.`,
  alternates: { canonical: ROUTES.ABOUT },
};

export default function AboutPage() {
  return (
    <main className="flex-1 pb-16">
      <Container>
        <Breadcrumbs items={[{ label: "About Us" }]} />

        {/* Hero Story Header */}
        <section className="grid grid-cols-1 items-center gap-10 border-b border-border-subtle py-8 lg:grid-cols-12 lg:py-12">
          <div className="lg:col-span-6">
            <p className="text-xs font-medium italic tracking-[0.18em] text-gold-text uppercase">
              The story behind Iraaitaa.
            </p>
            <h1 className="mt-3 font-serif text-3xl font-normal leading-tight text-ink sm:text-5xl">
              Two Friends. One Dream. A Little Sparkle.
            </h1>

            <div className="mt-6 space-y-4 text-sm leading-relaxed text-muted sm:text-base">
              <p>
                Some beautiful things begin with a conversation. Ours began with
                a friendship.
              </p>
              <p>
                Between endless cups of chai, late-night conversations, shared
                dreams, and a love for all things jewellery, two friends
                discovered a vision that would eventually become Iraaitaa.
              </p>
              <p>
                We always believed that jewellery was more than just an
                accessory. It was a reflection of personality, a quiet
                expression of confidence, and a little piece of happiness we
                could carry wherever we went.
              </p>
              <p>
                Yet, finding jewellery that was beautiful, affordable, and made
                for everyday life wasn&apos;t always easy. The pieces we loved
                often lost their shine too soon, while fine jewellery felt too
                precious to wear every day.
              </p>
              <p>And so, we asked ourselves a simple question:</p>
              <blockquote className="border-l-2 border-gold pl-4 font-serif text-lg font-medium text-ink sm:text-xl">
                Why should elegance be reserved for special occasions?
              </blockquote>
              <p>That question became the beginning of our journey.</p>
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

        {/* Editorial Story Chapters */}
        <section className="grid grid-cols-1 gap-6 border-b border-border-subtle py-12 lg:grid-cols-3">
          <article className="border border-border-subtle bg-surface p-7 sm:p-8">
            <h2 className="font-serif text-2xl font-normal text-ink">
              From Friendship to a Shared Dream
            </h2>
            <div className="mt-4 space-y-3.5 text-sm leading-relaxed text-muted">
              <p>
                With two different personalities, individual styles, and one
                shared vision, we set out to create something meaningful.
                Countless conversations, thoughtful research, material testing,
                and carefully curated designs brought our dream to life.
              </p>
              <p>
                Iraaitaa was born from the desire to make luxury feel personal,
                accessible, and effortless.
              </p>
              <p>
                Our collection brings together timeless elegance and modern
                design, with anti-tarnish jewellery made to complement the
                beautiful rhythm of everyday life — from your morning coffee to
                your evening celebrations, from ordinary moments to
                unforgettable memories.
              </p>
            </div>
          </article>

          <article className="border border-border-subtle bg-surface p-7 sm:p-8">
            <h2 className="font-serif text-2xl font-normal text-ink">
              More Than Just Jewellery
            </h2>
            <div className="mt-4 space-y-3.5 text-sm leading-relaxed text-muted">
              <p>
                At Iraaitaa, we believe that you don&apos;t need a special
                occasion to feel special.
              </p>
              <p>
                Every piece is thoughtfully curated to celebrate your
                individuality, enhance your confidence, and become a part of
                your own story.
              </p>
              <p>
                Because true elegance isn&apos;t about how much you spend.
                It&apos;s about how beautifully you express yourself.
              </p>
            </div>
          </article>

          <article className="border border-border-subtle bg-surface p-7 sm:p-8">
            <h2 className="font-serif text-2xl font-normal text-ink">
              A Little Piece of Us, A Beautiful Part of You
            </h2>
            <div className="mt-4 space-y-3.5 text-sm leading-relaxed text-muted">
              <p>
                What began as a dream between two friends is now a journey we
                are delighted to share with you.
              </p>
              <p>
                Every piece you choose carries a little of our passion, our
                friendship, and our belief that everyone deserves to shine.
              </p>
              <p>
                Thank you for being a part of our journey and allowing Iraaitaa
                to be a part of yours.
              </p>
            </div>
          </article>
        </section>

        {/* Sign-off Banner */}
        <section className="mx-auto max-w-2xl py-12 text-center">
          <p className="text-sm font-semibold text-ink sm:text-base">
            With love and a little sparkle,
          </p>
          <p className="mt-1 font-serif text-lg italic text-gold-text">
            The Founders of Iraaitaa.
          </p>

          <hr className="mx-auto my-7 w-24 border-border-strong" />

          <p className="font-serif text-xl font-medium tracking-wide text-ink sm:text-2xl">
            Iraaitaa — Made for Every Day. Meant for Every You.
          </p>
        </section>
      </Container>
    </main>
  );
}
