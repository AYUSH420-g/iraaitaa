import Link from "next/link";
import Container from "@/components/ui/Container";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import WhatsAppConsentButton from "@/components/ui/WhatsAppConsentButton";
import { buildWhatsAppEnquiryUrl, siteConfig } from "@/config/site";
import { ROUTES } from "@/config/routes";
import { EXTERNAL_LINK_PROPS } from "@/utils/sanitize";
import { buildPageMetadata } from "@/utils/seo";

export const metadata = buildPageMetadata({
  title: "Terms & Conditions, Shipping & Return Policy",
  description: `Terms & Conditions, Shipping & Delivery timeline, Cancellation rules, and Return Policy for ${siteConfig.brand.name} (iraaitaa.com, iraaitaa.org, and iraaitaa.online).`,
  canonical: ROUTES.TERMS,
  keywords: [
    "Iraaitaa terms and conditions",
    "Iraaitaa shipping policy",
    "Iraaitaa return policy",
    "iraaitaa.org terms",
    "iraaitaa.online terms",
    "anti-tarnish jewellery shipping India",
  ],
});

export default function TermsPage() {
  const instagram = siteConfig.social.find(
    (item) => item.label === "Instagram"
  );

  return (
    <main className="flex-1 pb-16">
      <Container>
        <Breadcrumbs
          items={[{ label: "Terms, Shipping & Return Policy" }]}
        />

        <article className="mx-auto max-w-3xl border border-border-subtle bg-surface p-7 sm:p-12">
          <p className="text-xs font-medium uppercase tracking-[0.22em] text-gold-text">
            Legal &amp; Store Policies
          </p>
          <h1 className="mt-2 font-serif text-3xl font-normal text-ink sm:text-4xl">
            Terms &amp; Conditions, Shipping &amp; Return Policy
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Please read these terms and store policies carefully before
            placing an order with {siteConfig.brand.name} (iraaitaa.com,
            iraaitaa.org, and iraaitaa.online). By confirming an order, you
            agree to the shipping, cancellation, and return rules set out below.
          </p>

          <div className="mt-8 space-y-8 text-sm leading-relaxed text-muted sm:text-base">
            {/* Section 1: Terms & Conditions */}
            <section className="space-y-4">
              <h2 className="border-b border-border-subtle pb-2 font-serif text-2xl text-ink">
                1. General Terms &amp; Conditions
              </h2>

              <div>
                <h3 className="font-serif text-lg text-ink">
                  1.1 Product Information &amp; Pricing
                </h3>
                <p className="mt-1.5">
                  All displayed specifications, dimensions, and Indian Rupee
                  (INR) prices are accurate to the best of our ability. Minor
                  colour or lighting variations may occur due to studio
                  photography and individual screen settings.
                </p>
              </div>

              <div>
                <h3 className="font-serif text-lg text-ink">
                  1.2 Order Confirmation &amp; Availability
                </h3>
                <p className="mt-1.5">
                  Orders are processed upon confirmation via WhatsApp or our
                  storefront concierge. Availability of pieces is confirmed at
                  the time of order verification.
                </p>
              </div>

              <div>
                <h3 className="font-serif text-lg text-ink">
                  1.3 Intellectual Property
                </h3>
                <p className="mt-1.5">
                  All designs, photography, product descriptions, and copy
                  displayed on {siteConfig.brand.name} (iraaitaa.com,
                  iraaitaa.org, and iraaitaa.online) remain the property of the
                  brand and may not be reproduced without prior written
                  permission.
                </p>
              </div>
            </section>

            {/* Section 2: Shopping & Delivery */}
            <section className="space-y-4">
              <h2 className="border-b border-border-subtle pb-2 font-serif text-2xl text-ink">
                2. Shopping &amp; Delivery (Shipping Policy)
              </h2>

              <p>
                At {siteConfig.brand.name}, we value our customers&apos; time
                and money, and strive hard to ensure that every customer
                receives their purchased piece in the finest condition within
                the committed timeline.
              </p>

              <div>
                <h3 className="font-serif text-lg text-ink">
                  2.1 Dispatch &amp; Order Tracking
                </h3>
                <ul className="mt-2 list-disc space-y-1.5 pl-5">
                  <li>
                    You will receive an order confirmation message/email once
                    your order is placed, and confirmed orders are dispatched
                    within <span className="font-medium text-ink">3–4 working days</span>.
                  </li>
                  <li>
                    Once your order is dispatched, tracking details will be
                    shared over <span className="font-medium text-ink">SMS and/or WhatsApp</span>.
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="font-serif text-lg text-ink">
                  2.2 Delivery Timeline (Within India)
                </h3>
                <p className="mt-1.5">
                  Delivery timelines depend on the customer&apos;s delivery
                  address, with a general range of{" "}
                  <span className="font-medium text-ink">4–12 working days</span>:
                </p>
                <ul className="mt-2 list-disc space-y-1.5 pl-5">
                  <li>
                    <span className="font-medium text-ink">
                      Metros &amp; Tier 1 cities:
                    </span>{" "}
                    4–7 working days
                  </li>
                  <li>
                    <span className="font-medium text-ink">
                      Tier 2 &amp; 3 cities and Rural areas:
                    </span>{" "}
                    10–12 working days
                  </li>
                  <li>
                    Delivery may be delayed by 2–3 working days depending on the
                    destination pin code or courier conditions.
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="font-serif text-lg text-ink">
                  2.3 Shipping Fee within India
                </h3>
                <ul className="mt-2 list-disc space-y-1.5 pl-5">
                  <li>
                    <span className="font-medium text-ink">Free shipping</span>{" "}
                    on cart values of <span className="font-medium text-ink">₹999 or above</span>.
                  </li>
                  <li>
                    A flat <span className="font-medium text-ink">₹59 shipping fee</span>{" "}
                    applies if the cart value is{" "}
                    <span className="font-medium text-ink">less than ₹999</span>.
                  </li>
                  <li>Shipping fees are non-refundable.</li>
                </ul>
              </div>

              <p className="text-xs sm:text-sm">
                For shipping queries, WhatsApp us at{" "}
                <WhatsAppConsentButton
                  href={buildWhatsAppEnquiryUrl(
                    "Hello Iraaitaa, I have a query regarding my order shipping."
                  )}
                  className="inline font-medium text-ink underline underline-offset-4 hover:text-gold-text"
                >
                  {siteConfig.contact.phone}
                </WhatsAppConsentButton>
                {instagram ? (
                  <>
                    {" "}
                    or DM us on Instagram (
                    <a
                      href={instagram.href}
                      {...EXTERNAL_LINK_PROPS}
                      className="font-medium text-ink underline underline-offset-4 hover:text-gold-text"
                    >
                      {instagram.handle}
                    </a>
                    )
                  </>
                ) : null}
                . Thank you for your patience and cooperation.
              </p>
            </section>

            {/* Section 3: Cancellation Policy */}
            <section className="space-y-3">
              <h2 className="border-b border-border-subtle pb-2 font-serif text-2xl text-ink">
                3. Cancellation Policy
              </h2>
              <p>
                Considering operational and dispatch challenges,{" "}
                <span className="font-medium text-ink">
                  we do not accept order cancellations
                </span>{" "}
                once an order has been placed and confirmed (and orders cannot
                be cancelled after they have been shipped out). We kindly
                request customers to review their selection and delivery details
                carefully before ordering and to avoid impulsive orders.
              </p>
            </section>

            {/* Section 4: Return & Replacement Policy */}
            <section className="space-y-4">
              <h2 className="border-b border-border-subtle pb-2 font-serif text-2xl text-ink">
                4. Return &amp; Replacement Policy
              </h2>

              <div className="border border-border-strong bg-bg-primary p-4 sm:p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gold-text">
                  Key Return Rules
                </p>
                <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-sm text-ink">
                  <li>
                    Report damage claims within{" "}
                    <span className="font-medium">48 hours of delivery</span>
                  </li>
                  <li>
                    <span className="font-medium">₹50 return processing fee</span>{" "}
                    applicable on eligible returns
                  </li>
                  <li>
                    Keep all tags, shipping labels, and original packaging intact
                  </li>
                  <li>
                    A single, continuous, uncut unboxing video is mandatory
                  </li>
                </ul>
              </div>

              <p>
                We quality-check every piece of anti-tarnish jewellery and
                record a packing/dispatch video before shipping so you receive
                your order in great condition. Because of this,{" "}
                <span className="font-medium text-ink">
                  we only accept returns or replacements if the product arrives
                  physically damaged
                </span>
                . We do not accept any other kind of return.
              </p>

              <div>
                <h3 className="font-serif text-lg text-ink">
                  4.1 When Returns Are Accepted
                </h3>
                <ul className="mt-2 list-disc space-y-1.5 pl-5">
                  <li>
                    <span className="font-medium text-ink">
                      Damaged on arrival:
                    </span>{" "}
                    A return or replacement is only considered if the jewellery
                    arrives physically damaged.
                  </li>
                  <li>
                    <span className="font-medium text-ink">
                      No general returns:
                    </span>{" "}
                    We do not accept returns or exchanges for change of mind,
                    dislike of design or size, wrong selection, or minor
                    colour/lighting differences.
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="font-serif text-lg text-ink">
                  4.2 Mandatory Unboxing Video &amp; Time Limit
                </h3>
                <ul className="mt-2 list-disc space-y-1.5 pl-5">
                  <li>
                    <span className="font-medium text-ink">
                      Report within 48 hours:
                    </span>{" "}
                    You must message or email us within{" "}
                    <span className="font-medium text-ink">
                      48 hours of delivery
                    </span>
                    . Late requests will not be accepted.
                  </li>
                  <li>
                    <span className="font-medium text-ink">
                      Single continuous video:
                    </span>{" "}
                    You must share a clear, uncut unboxing video showing the
                    sealed parcel from all sides (including the shipping label)
                    before opening, the opening process, and the damage clearly.
                    Claims without a proper unboxing video will not be accepted.
                  </li>
                  <li>
                    <span className="font-medium text-ink">
                      Keep packaging intact:
                    </span>{" "}
                    Do not throw away the parcel box, tags, or jewellery
                    packaging until your claim is reviewed.
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="font-serif text-lg text-ink">
                  4.3 Courier Damage &amp; Post-Delivery Care
                </h3>
                <ul className="mt-2 list-disc space-y-1.5 pl-5">
                  <li>
                    <span className="font-medium text-ink">
                      Courier handling:
                    </span>{" "}
                    Every order is verified and video-recorded before dispatch,
                    so we are not responsible for transit/courier mishandling or
                    delays beyond our control.{" "}
                    <span className="italic">
                      (Tip: If the outer parcel looks tampered with or crushed
                      at delivery, note it on the delivery slip if possible and
                      record the unboxing immediately.)
                    </span>
                  </li>
                  <li>
                    <span className="font-medium text-ink">Not eligible:</span>{" "}
                    We cannot accept returns for items that have been worn,
                    used, altered, dropped, or damaged after delivery, exposed
                    to harsh chemicals or perfumes, or affected by normal wear
                    and tear.
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="font-serif text-lg text-ink">
                  4.4 How to Raise a Damage Claim
                </h3>
                <ul className="mt-2 list-disc space-y-1.5 pl-5">
                  <li>
                    Send your <span className="font-medium text-ink">Order ID</span>,
                    clear photos, and the{" "}
                    <span className="font-medium text-ink">
                      uncut unboxing video
                    </span>{" "}
                    to WhatsApp (
                    <WhatsAppConsentButton
                      href={buildWhatsAppEnquiryUrl(
                        "Hello Iraaitaa, I would like to raise a damage claim for my order."
                      )}
                      className="inline font-medium text-ink underline underline-offset-4 hover:text-gold-text"
                    >
                      {siteConfig.contact.phone}
                    </WhatsAppConsentButton>
                    ) or email (
                    <a
                      href={`mailto:${siteConfig.contact.email}`}
                      className="font-medium text-ink underline underline-offset-4 hover:text-gold-text"
                    >
                      {siteConfig.contact.email}
                    </a>
                    ) within{" "}
                    <span className="font-medium text-ink">
                      48 hours of delivery
                    </span>
                    .
                  </li>
                  <li>
                    Once verified, we will let you know the next steps for a
                    replacement and any applicable ₹50 return processing fee.
                  </li>
                </ul>
              </div>

              <p className="border-t border-border-subtle pt-4 text-xs text-muted">
                Please also review our{" "}
                <Link
                  href={ROUTES.PRIVACY_POLICY}
                  className="font-medium text-ink underline underline-offset-4 hover:text-gold-text"
                >
                  Privacy Policy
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
