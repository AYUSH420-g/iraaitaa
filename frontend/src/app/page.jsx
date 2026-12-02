import { Suspense } from "react";
import HeroSection from "@/components/home/HeroSection";
import CategoryShowcase from "@/components/home/CategoryShowcase";
import FeaturedCollections from "@/components/home/FeaturedCollections";
import ProductShowcaseSection from "@/components/home/ProductShowcaseSection";
import PromoBanner from "@/components/home/PromoBanner";
import OccasionSection from "@/components/home/OccasionSection";
import BrandStorySection from "@/components/home/BrandStorySection";
import BrandBenefitsSection from "@/components/home/BrandBenefitsSection";
import EnquirySection from "@/components/home/EnquirySection";
import GallerySection from "@/components/home/GallerySection";
import Container from "@/components/ui/Container";
import Skeleton from "@/components/ui/Skeleton";
import { getCategories } from "@/services/categoryService";
import { getProductsSafe } from "@/services/productService";
import {
  brandBenefitsData,
  featuredCollectionsData,
  galleryFeedData,
  occasionsData,
  priceEditsData,
} from "@/data/collections";
import { ROUTES } from "@/config/routes";

export const metadata = {
  title: "Iraaitaa — Fine Jewellery Atelier | 18K & 22K Gold, Sterling Silver",
  description:
    "Discover handcrafted rings, earrings, necklaces, bracelets, bangles, pendants, and bridal jewellery sets in 18K/22K gold and 925 sterling silver.",
};

async function HomeDynamicSections() {
  const [categories, newArrivalsRes, bestSellersRes] = await Promise.all([
    getCategories(),
    getProductsSafe({ isNewArrival: true, sort: "newest", limit: 8 }),
    getProductsSafe({ isBestSeller: true, sort: "featured", limit: 8 }),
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

export default function HomePage() {
  return (
    <main className="flex-1">
      {/* 3. Premium full-width hero section with CTA */}
      <HeroSection />

      {/* 4-7. Dynamic Categories & Product Showcases */}
      <Suspense fallback={<HomeCatalogFallback />}>
        <HomeDynamicSections />
      </Suspense>

      {/* 8. Premium promotional banner */}
      <PromoBanner />

      {/* 9. Shop by occasion */}
      <OccasionSection occasions={occasionsData} />

      {/* 10. Brand story */}
      <BrandStorySection />

      {/* 11. Brand benefits and services */}
      <BrandBenefitsSection benefits={brandBenefitsData} />

      {/* 12. Contact or jewellery enquiry section */}
      <EnquirySection />

      {/* 13. Instagram-style jewellery gallery */}
      <GallerySection gallery={galleryFeedData} />
    </main>
  );
}
