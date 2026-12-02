import Container from "@/components/ui/Container";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { siteConfig } from "@/config/site";
import { ROUTES } from "@/config/routes";

export const metadata = {
  title: "Privacy Policy",
  description: `Privacy notice and browser storage practices for ${siteConfig.brand.name}.`,
  alternates: { canonical: ROUTES.PRIVACY_POLICY },
};

export default function PrivacyPolicyPage() {
  return (
    <main className="flex-1 pb-16">
      <Container>
        <Breadcrumbs items={[{ label: "Privacy Policy" }]} />

        <article className="mx-auto max-w-3xl border border-border-subtle bg-surface p-7 sm:p-12">
          <p className="text-xs font-medium uppercase tracking-[0.22em] text-gold-text">
            Legal Information
          </p>
          <h1 className="mt-2 font-serif text-3xl font-normal text-ink sm:text-4xl">
            Privacy Policy
          </h1>

          <div className="mt-8 space-y-6 text-sm leading-relaxed text-muted sm:text-base">
            <section>
              <h2 className="font-serif text-xl text-ink">1. Scope</h2>
              <p className="mt-2">
                This storefront operates as a public jewellery showcase for{" "}
                {siteConfig.brand.name}. We do not require customer account
                registration or collect online payment details on this
                platform.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-xl text-ink">
                2. Local Browser Storage
              </h2>
              <p className="mt-2">
                Your browser&apos;s local storage is used solely to remember
                recently viewed jewellery pieces for your convenience. No
                personal credentials or sensitive data are stored.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-xl text-ink">
                3. Direct Concierge Enquiries
              </h2>
              <p className="mt-2">
                When you choose to initiate an enquiry via WhatsApp, telephone,
                or email ({siteConfig.contact.email}), any details you share are
                used exclusively to respond to your jewellery enquiry.
              </p>
            </section>
          </div>
        </article>
      </Container>
    </main>
  );
}
