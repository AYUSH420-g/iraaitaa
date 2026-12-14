import Link from "next/link";
import Container from "@/components/ui/Container";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { siteConfig } from "@/config/site";
import { ROUTES } from "@/config/routes";
import { buildPageMetadata } from "@/utils/seo";

export const metadata = buildPageMetadata({
  title: "Privacy Policy",
  description: `Privacy Policy for ${siteConfig.brand.name} (iraaitaa.com, iraaitaa.org, and iraaitaa.online) — how we collect, use, store, and protect your personal information.`,
  canonical: ROUTES.PRIVACY_POLICY,
  keywords: [
    "Iraaitaa privacy policy",
    "iraaitaa.com privacy",
    "iraaitaa.org privacy",
    "iraaitaa.online privacy",
    "data protection jewellery store India",
  ],
});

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
          <p className="mt-3 text-xs uppercase tracking-[0.14em] text-muted">
            Effective from: 01/01/2027
          </p>

          <div className="mt-8 space-y-7 text-sm leading-relaxed text-muted sm:text-base">
            <section className="space-y-3">
              <p>
                This privacy policy sets out how{" "}
                <span className="font-medium text-ink">
                  iraaitaa.com, iraaitaa.org, and iraaitaa.online
                </span>{" "}
                ({siteConfig.brand.name}) use and protect any information that
                you give {siteConfig.brand.name} when you use these websites.
              </p>
              <p>
                {siteConfig.brand.name} is committed to ensuring that your
                privacy is protected. Should we ask you to provide certain
                information by which you can be identified when using{" "}
                <span className="font-medium text-ink">
                  iraaitaa.com, iraaitaa.org, or iraaitaa.online
                </span>
                , you can be assured that it will only be used in accordance with
                this privacy statement.
              </p>
              <p>
                We may change this policy from time to time by updating this
                page. You should check this page periodically to ensure that you
                are happy with any changes. This policy is effective from{" "}
                <span className="font-medium text-ink">01/01/2027</span>.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-xl text-ink">
                1. What Information We Collect
              </h2>
              <p className="mt-2">
                When you browse, place an enquiry/order, or interact with our
                storefront, we may collect the following information:
              </p>
              <ul className="mt-3 list-disc space-y-1.5 pl-5">
                <li>Name and date of birth</li>
                <li>
                  Contact information including email address, phone/WhatsApp
                  number, and delivery address
                </li>
                <li>
                  Demographic information such as postcode / PIN code,
                  preferences, and interests
                </li>
                <li>
                  Other information relevant to customer enquiries, surveys,
                  and/or offers
                </li>
              </ul>
              <p className="mt-3">
                In addition, your browser&apos;s local storage is used solely to
                remember your shopping bag and recently viewed jewellery pieces
                for your convenience.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-xl text-ink">
                2. What We Do With the Information We Gather
              </h2>
              <p className="mt-2">
                We require this information to understand your needs, fulfil
                your enquiries and orders, and provide you with a better service,
                in particular for the following reasons:
              </p>
              <ul className="mt-3 list-disc space-y-1.5 pl-5">
                <li>Internal record keeping and order processing</li>
                <li>
                  Improving our anti-tarnish jewellery products and customer
                  services
                </li>
                <li>
                  Periodically sending promotional emails about new products,
                  special offers, or other updates we think you may find
                  interesting using the email address you provided (you may opt
                  out at any time)
                </li>
                <li>
                  Contacting you from time to time for market research purposes
                  by email, phone, WhatsApp, or mail, and customising the website
                  according to your interests
                </li>
              </ul>
            </section>

            <section>
              <h2 className="font-serif text-xl text-ink">
                3. Security &amp; Third-Party Disclosure
              </h2>
              <div className="mt-2 space-y-3">
                <p>
                  We are committed to ensuring that your information is secure.
                  In order to prevent unauthorised access or disclosure, we have
                  put in place suitable physical, electronic, and managerial
                  procedures to safeguard and secure the information we collect
                  online.
                </p>
                <p>
                  We will not sell, distribute, or lease your personal
                  information to third parties unless we have your permission,
                  it is required by trusted courier/delivery partners solely to
                  deliver your order, or we are required by law to do so. We may
                  use your personal information to send you promotional
                  information about third parties which we think you may find
                  interesting only if you tell us that you wish this to happen.
                </p>
              </div>
            </section>

            <section>
              <h2 className="font-serif text-xl text-ink">
                4. Controlling &amp; Correcting Your Personal Information
              </h2>
              <p className="mt-2">
                If you believe that any information we are holding on you is
                incorrect or incomplete, or if you wish to opt out of
                promotional communications, please write to or email us as soon
                as possible at{" "}
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  className="font-medium text-ink underline underline-offset-4 hover:text-gold-text"
                >
                  {siteConfig.contact.email}
                </a>{" "}
                or reach us via WhatsApp at{" "}
                <a
                  href={`tel:${siteConfig.contact.phone.replace(/\s+/g, "")}`}
                  className="font-medium text-ink underline underline-offset-4 hover:text-gold-text"
                >
                  {siteConfig.contact.phone}
                </a>{" "}
                ({siteConfig.contact.address}). We will promptly correct any
                information found to be incorrect.
              </p>
              <p className="mt-4 border-t border-border-subtle pt-4 text-xs text-muted">
                Please also review our{" "}
                <Link
                  href={ROUTES.TERMS}
                  className="font-medium text-ink underline underline-offset-4 hover:text-gold-text"
                >
                  Terms &amp; Conditions, Shipping &amp; Return Policy
                </Link>
                .
              </p>
            </section>
          </div>
        </article>
      </Container>
    </main>
  );
}
