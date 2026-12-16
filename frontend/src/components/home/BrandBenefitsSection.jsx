import {
  Droplets,
  Gem,
  MessageCircle,
  PackageCheck,
  Scale,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import Container from "@/components/ui/Container";

const ICON_MAP = {
  Droplets,
  Gem,
  Scale,
  ShieldCheck,
  Sparkles,
  MessageCircle,
  PackageCheck,
};

export default function BrandBenefitsSection({ benefits = [] }) {
  if (!benefits.length) return null;

  return (
    <section
      className="border-b border-border-subtle bg-surface py-5 sm:py-7 lg:py-8"
      aria-label="Brand benefits and services"
    >
      <Container>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
          {benefits.map((benefit) => {
            const Icon = ICON_MAP[benefit.icon] || Gem;
            return (
              <div
                key={benefit.id}
                className="border border-border-subtle bg-bg-primary/60 p-5 sm:p-6"
              >
                <Icon
                  className="h-5 w-5 text-gold-text"
                  aria-hidden="true"
                />
                <h3 className="mt-4 font-serif text-lg font-normal text-ink">
                  {benefit.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {benefit.description}
                </p>
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
