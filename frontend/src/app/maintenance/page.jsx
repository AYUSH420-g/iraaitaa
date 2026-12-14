import { MessageCircle, Sparkles } from "lucide-react";
import Container from "@/components/ui/Container";
import WhatsAppConsentButton from "@/components/ui/WhatsAppConsentButton";
import { buildWhatsAppEnquiryUrl, siteConfig } from "@/config/site";

export const metadata = {
  title: "Scheduled Maintenance",
  description: `${siteConfig.brand.name} storefront is undergoing scheduled updates.`,
  robots: { index: false, follow: false },
};

export default function MaintenancePage() {
  return (
    <main className="flex flex-1 items-center py-20">
      <Container>
        <div className="mx-auto max-w-xl border border-border-subtle bg-surface px-6 py-14 text-center sm:px-12">
          <div className="mx-auto flex h-12 w-12 items-center justify-center border border-gold/40 bg-gold/10 text-gold-text">
            <Sparkles className="h-5 w-5" aria-hidden="true" />
          </div>
          <p className="mt-5 text-xs font-medium uppercase tracking-[0.24em] text-gold-text">
            Atelier Update in Progress
          </p>
          <h1 className="mt-3 font-serif text-3xl font-normal text-ink sm:text-4xl">
            We Will Return Shortly
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
            Our digital storefront is currently undergoing scheduled
            maintenance. For urgent jewellery enquiries, please reach our
            concierge directly.
          </p>
          <div className="mt-8 flex justify-center">
            <WhatsAppConsentButton
              href={buildWhatsAppEnquiryUrl()}
              className="inline-flex min-h-11 items-center gap-2 border border-ink bg-ink px-6 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-bg-primary transition-colors hover:border-gold hover:bg-gold hover:text-ink"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Contact Concierge on WhatsApp
            </WhatsAppConsentButton>
          </div>
        </div>
      </Container>
    </main>
  );
}
