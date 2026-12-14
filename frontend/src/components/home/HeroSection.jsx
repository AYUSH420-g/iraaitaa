import HeroSlider from "@/components/home/HeroSlider";
import { siteConfig } from "@/config/site";

export default function HeroSection({ heroImages }) {
  return (
    <section
      aria-label="Featured jewellery campaign"
      className="relative overflow-hidden border-b border-border-subtle bg-bg-secondary"
    >
      <h1 className="sr-only">
        {siteConfig.brand.name} — {siteConfig.brand.tagline}
      </h1>
      <div className="relative aspect-[4/3] w-full sm:aspect-[16/9] lg:aspect-auto lg:h-[540px] xl:h-[600px]">
        <HeroSlider images={heroImages} />
      </div>
    </section>
  );
}
