import { Suspense } from "react";
import HeroSection from "@/components/home/HeroSection";
import CategoryShowcase from "@/components/home/CategoryShowcase";
import ProductShowcaseSection from "@/components/home/ProductShowcaseSection";
import OccasionSection from "@/components/home/OccasionSection";
import LuxuryThatLastsSection from "@/components/home/LuxuryThatLastsSection";
import BrandStorySection from "@/components/home/BrandStorySection";
import BrandBenefitsSection from "@/components/home/BrandBenefitsSection";
import EnquirySection from "@/components/home/EnquirySection";
import GallerySection from "@/components/home/GallerySection";
import Container from "@/components/ui/Container";
import Skeleton from "@/components/ui/Skeleton";
import { ProductCardSkeleton } from "@/components/ui/PageSkeletons";
import { getCategories } from "@/services/categoryService";
import { getProductsSafe } from "@/services/productService";
import { getSiteSettings } from "@/services/siteService";
import {
  brandBenefitsData,
  galleryFeedData,
  occasionsData,
} from "@/data/collections";
import { ROUTES } from "@/config/routes";
import { siteConfig } from "@/config/site";
import { buildPageMetadata } from "@/utils/seo";

export const metadata = buildPageMetadata({
  title: {
    absolute: `${siteConfig.brand.name} — ${siteConfig.brand.tagline} | Anti-Tarnish Everyday Luxury`,
  },
  description:
    "Discover Iraaitaa anti-tarnish everyday luxury jewellery — waterproof, sweat-resistant earrings, neckpieces, rings, bracelets & kadas, plus handcrafted Navratri oxidised sets.",
  canonical: ROUTES.HOME,
  keywords: [
    "anti-tarnish everyday luxury jewellery",
    "Iraaitaa fine jewellery",
    "Navratri oxidised jewellery India",
    "affordable luxury jewelry India",
  ],
});

async function HomeDynamicSections() {
  const [categories, newArrivalsRes, bestSellersRes] = await Promise.all([
    getCategories(),
    getProductsSafe({ isNewArrival: true, sort: "newest", limit: 6 }),
    getProductsSafe({ isBestSeller: true, sort: "featured", limit: 6 }),
  ]);

  return (
    <>
      {/* 4. Shop by category */}
      <CategoryShowcase categories={categories} />

      {/* 5. Just landed */}
      <ProductShowcaseSection
        id="new-arrivals-heading"
        title="Just Landed"
        subtitle="Meet IRAAITAA’s anti-tarnish essentials—waterproof, sweat-proof, and crafted to keep shining through your busiest days and brightest nights"
        products={newArrivalsRes.items}
        viewAllHref={`${ROUTES.PRODUCTS}?sort=newest`}
        viewAllLabel="View All"
      />

      {/* 7. Client favourites */}
      <ProductShowcaseSection
        id="best-sellers-heading"
        title="Client Favourites"
        subtitle="Most requested Dainty, minimalist silhouettes, Versatile layering potential, Lightweight comfort in all anti tarnish jewellery"
        products={bestSellersRes.items}
        viewAllHref={`${ROUTES.PRODUCTS}?sort=featured`}
        viewAllLabel="View All"
        className="border-t border-border-subtle bg-bg-primary"
      />
    </>
  );
}

function HomeCatalogFallback() {
  return (
    <>
      <section className="pt-4 pb-3 sm:pt-6 sm:pb-4 lg:pt-7 lg:pb-4" aria-hidden="true">
        <Container>
          <Skeleton className="h-7 w-48" />
          <div className="mt-4 flex gap-3 overflow-hidden sm:mt-5 md:grid md:grid-cols-3 md:gap-4 lg:grid-cols-6">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="flex w-[84px] shrink-0 flex-col items-center md:w-auto"
              >
                <Skeleton className="aspect-square w-full rounded-xl md:rounded-none" />
                <Skeleton className="mt-2 h-3.5 w-14" />
              </div>
            ))}
          </div>
        </Container>
      </section>
      <section className="py-4 sm:py-6 lg:py-8" aria-hidden="true">
        <Container>
          <Skeleton className="h-7 w-44" />
          <div className="mt-4 flex gap-3 overflow-hidden sm:mt-6 md:grid md:grid-cols-3 md:gap-5 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="w-[44vw] min-w-[152px] max-w-[188px] shrink-0 md:w-auto md:min-w-0 md:max-w-none"
              >
                <ProductCardSkeleton />
              </div>
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}

export default async function HomePage() {
  const siteSettings = await getSiteSettings();

  return (
    <main className="flex-1">
      {/* 3. Full-width responsive hero banner slider */}
      <HeroSection heroImages={siteSettings.heroImages} />

      {/* 4-7. Dynamic Categories & Product Showcases */}
      <Suspense fallback={<HomeCatalogFallback />}>
        <HomeDynamicSections />
      </Suspense>

      {/* Luxury That Lasts — Anti-Tarnish Benefits */}
      <LuxuryThatLastsSection />

      {/* 8. Shop by occasion */}
      <OccasionSection occasions={occasionsData} />

      {/* 9. Brand story */}
      <BrandStorySection />

      {/* 10. Brand benefits and services */}
      <BrandBenefitsSection benefits={brandBenefitsData} />

      {/* 11. Contact or jewellery enquiry section */}
      <EnquirySection />

      {/* 12. Instagram-style jewellery gallery */}
      <GallerySection gallery={galleryFeedData} />
    </main>
  );
}
