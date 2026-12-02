import Container from "@/components/ui/Container";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { siteConfig } from "@/config/site";
import { ROUTES } from "@/config/routes";

export const metadata = {
  title: "Terms & Conditions",
  description: `Terms of use and product presentation terms for ${siteConfig.brand.name}.`,
  alternates: { canonical: ROUTES.TERMS },
};

export default function TermsPage() {
  return (
    <main className="flex-1 pb-16">
      <Container>
        <Breadcrumbs items={[{ label: "Terms & Conditions" }]} />

        <article className="mx-auto max-w-3xl border border-border-subtle bg-surface p-7 sm:p-12">
          <p className="text-xs font-medium uppercase tracking-[0.22em] text-gold-text">
            Legal Information
          </p>
          <h1 className="mt-2 font-serif text-3xl font-normal text-ink sm:text-4xl">
            Terms &amp; Conditions
          </h1>

          <div className="mt-8 space-y-6 text-sm leading-relaxed text-muted sm:text-base">
            <section>
              <h2 className="font-serif text-xl text-ink">
                1. Product Information &amp; Pricing
              </h2>
              <p className="mt-2">
                All displayed weights, dimensions, and Indian Rupee (INR) prices
                are indicative catalogue references. Handcrafted fine jewellery
                may exhibit minor natural variations in gram weight or stone
                characteristics.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-xl text-ink">
                2. Availability &amp; Made-to-Order Pieces
              </h2>
              <p className="mt-2">
                Pieces marked as &ldquo;Made to Order&rdquo; are crafted
                following confirmation with our concierge team. Availability is
                confirmed directly at the time of enquiry.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-xl text-ink">
                3. Intellectual Property
              </h2>
              <p className="mt-2">
                All designs, photography, and copy displayed on{" "}
                {siteConfig.brand.name} remain the property of the brand and may
                not be reproduced without prior written permission.
              </p>
            </section>
          </div>
        </article>
      </Container>
    </main>
  );
}
