import { Suspense } from "react";
import dynamic from "next/dynamic";
import HeroSection from "@/components/home/HeroSection";
import CategoryShowcase from "@/components/home/CategoryShowcase";
import LazySection from "@/components/ui/LazySection";
import Container from "@/components/ui/Container";
import Skeleton from "@/components/ui/Skeleton";

const FeaturedCollections = dynamic(() =>
  import("@/components/home/FeaturedCollections")
);
const ProductShowcaseSection = dynamic(() =>
  import("@/components/home/ProductShowcaseSection")
);
const PromoBanner = dynamic(() => import("@/components/home/PromoBanner"));
const OccasionSection = dynamic(() =>
  import("@/components/home/OccasionSection")
);
const BrandStorySection = dynamic(() =>
  import("@/components/home/BrandStorySection")
);
const BrandBenefitsSection = dynamic(() =>
  import("@/components/home/BrandBenefitsSection")
);
const EnquirySection = dynamic(() =>
  import("@/components/home/EnquirySection")
);
const GallerySection = dynamic(() =>
  import("@/components/home/GallerySection")
);
import { getCategories } from "@/services/categoryService";
import { getProductsSafe } from "@/services/productService";
import { getSiteSettings } from "@/services/siteService";
import {
  brandBenefitsData,
  featuredCollectionsData,
  galleryFeedData,
  occasionsData,
  priceEditsData,
} from "@/data/collections";
import { ROUTES } from "@/config/routes";
import { siteConfig } from "@/config/site";
import { buildPageMetadata } from "@/utils/seo";

export const metadata = buildPageMetadata({
  title: {
    absolute: `${siteConfig.brand.name} — ${siteConfig.brand.tagline} | Anti-Tarnish Fine Jewellery`,
  },
  description:
    "Discover Iraaitaa timeless, high-quality, anti-tarnish everyday luxury jewellery — handcrafted rings, earrings, necklaces, bracelets, bangles, pendants, and bridal sets in 18K/22K gold and 925 sterling silver.",
  canonical: ROUTES.HOME,
  keywords: [
    "anti-tarnish everyday luxury jewellery",
    "Iraaitaa fine jewellery",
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

      {/* 5. Featured collections & price edits */}
      <FeaturedCollections
        collections={featuredCollectionsData}
        priceEdits={priceEditsData}
      />

      {/* 6. New arrivals */}
      <ProductShowcaseSection
        id="new-arrivals-heading"
        eyebrow="Just Landed"
        title="New Arrivals"
        subtitle="Freshly crafted rings, pendant chains, earrings, and silver keepsakes added to the atelier."
        products={newArrivalsRes.items}
        viewAllHref={`${ROUTES.PRODUCTS}?sort=newest`}
        viewAllLabel="View All New Arrivals"
      />

      {/* 7. Best-selling products */}
      <ProductShowcaseSection
        id="best-sellers-heading"
        eyebrow="Client Favourites"
        title="Best-Selling Pieces"
        subtitle="Most-requested silhouettes in 18K gold, 22K bridal craftsmanship, and 925 sterling silver."
        products={bestSellersRes.items}
        viewAllHref={`${ROUTES.PRODUCTS}?sort=featured`}
        viewAllLabel="Explore Best Sellers"
        className="border-t border-border-subtle bg-bg-primary"
      />
    </>
  );
}

function HomeCatalogFallback() {
  return (
    <Container className="py-12">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-7">
        {Array.from({ length: 7 }).map((_, idx) => (
          <Skeleton key={idx} className="aspect-square w-full" />
        ))}
      </div>
    </Container>
  );
}

export default async function HomePage() {
  const siteSettings = await getSiteSettings();

  return (
    <main className="flex-1">
      {/* 3. Premium full-width hero section with 3-image auto-swipe slider */}
      <HeroSection heroImages={siteSettings.heroImages} />

      {/* 4-7. Dynamic Categories & Product Showcases */}
      <Suspense fallback={<HomeCatalogFallback />}>
        <HomeDynamicSections />
      </Suspense>

      {/* 8. Premium promotional banner */}
      <LazySection minHeightClass="h-44 sm:h-60">
        <PromoBanner />
      </LazySection>

      {/* 9. Shop by occasion */}
      <LazySection minHeightClass="h-72 sm:h-96">
        <OccasionSection occasions={occasionsData} />
      </LazySection>

      {/* 10. Brand story */}
      <LazySection minHeightClass="h-72 sm:h-96">
        <BrandStorySection />
      </LazySection>

      {/* 11. Brand benefits and services */}
      <LazySection minHeightClass="h-48 sm:h-64">
        <BrandBenefitsSection benefits={brandBenefitsData} />
      </LazySection>

      {/* 12. Contact or jewellery enquiry section */}
      <LazySection minHeightClass="h-48 sm:h-64">
        <EnquirySection />
      </LazySection>

      {/* 13. Instagram-style jewellery gallery */}
      <LazySection minHeightClass="h-64 sm:h-80">
        <GallerySection gallery={galleryFeedData} />
      </LazySection>
    </main>
  );
}
