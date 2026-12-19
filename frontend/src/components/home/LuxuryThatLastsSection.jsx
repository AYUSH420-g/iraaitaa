import { ArrowRight } from "lucide-react";
import Container from "@/components/ui/Container";
import Button from "@/components/ui/Button";
import SectionHeading from "@/components/ui/SectionHeading";
import AntiTarnishBenefitIcon from "@/components/anti-tarnish/AntiTarnishBenefitIcon";
import {
  ANTI_TARNISH_BENEFITS,
  ANTI_TARNISH_CONTENT,
} from "@/data/antiTarnish";
import { ROUTES } from "@/config/routes";

export default function LuxuryThatLastsSection() {
  return (
    <section
      className="border-t border-border-subtle bg-bg-secondary/35 py-5 sm:py-7 lg:py-9"
      aria-labelledby="luxury-that-lasts-heading"
    >
      <Container>
        <SectionHeading
          headingId="luxury-that-lasts-heading"
          eyebrow={ANTI_TARNISH_CONTENT.title}
          title="Luxury That Lasts"
          subtitle={ANTI_TARNISH_CONTENT.tagline}
        />

        <div className="mt-5 grid grid-cols-2 gap-3 sm:mt-6 sm:grid-cols-3 sm:gap-4">
          {ANTI_TARNISH_BENEFITS.map((benefit) => (
            <div
              key={benefit.id}
              className="group border border-border-subtle bg-surface p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-ink sm:p-5"
            >
              <AntiTarnishBenefitIcon
                name={benefit.icon}
                className="h-5 w-5 text-gold-text transition-transform duration-300 group-hover:scale-110"
              />
              <h3 className="mt-3 font-serif text-base font-normal text-ink sm:text-lg">
                {benefit.title}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-muted sm:text-sm">
                {benefit.description}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-6 text-center sm:mt-7">
          <Button href={ROUTES.ANTI_TARNISH} variant="secondary" size="md">
            <span>Discover Anti-Tarnish Jewellery</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </Container>
    </section>
  );
}
