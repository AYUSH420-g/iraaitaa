import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const frontendRoot = path.resolve(import.meta.dirname, "..");

function readFrontendFile(relativePath) {
  return fs.readFileSync(path.join(frontendRoot, relativePath), "utf8");
}

test("HeroSection removes requested copy/buttons and HeroSlider links slides to collections with responsive fit", () => {
  const heroSource = readFrontendFile("src/components/home/HeroSection.jsx");
  assert.ok(!heroSource.includes("Quiet Luxury, Crafted for Every Moment"));
  assert.ok(
    !heroSource.includes(
      "Discover 18K and 22K gold silhouettes alongside luminous 925"
    )
  );
  assert.ok(!heroSource.includes("Explore All Pieces"));
  assert.ok(!heroSource.includes("View Collections"));
  assert.ok(heroSource.includes('className="sr-only"'));
  assert.ok(heroSource.includes("aspect-[4/3]"));

  const sliderSource = readFrontendFile("src/components/home/HeroSlider.jsx");
  assert.ok(sliderSource.includes("ROUTES.COLLECTIONS"));
  assert.ok(sliderSource.includes("object-contain"));
});

test("Privacy Policy page includes Iraaitaa domains, rules, and effective date", () => {
  const privacySource = readFrontendFile("src/app/privacy-policy/page.jsx");
  assert.ok(privacySource.includes("iraaitaa.com"));
  assert.ok(privacySource.includes("iraaitaa.org"));
  assert.ok(privacySource.includes("iraaitaa.online"));
  assert.ok(privacySource.includes("01/01/2027"));
  assert.ok(privacySource.includes("Name and date of birth"));
  assert.ok(privacySource.includes("siteConfig.contact.email"));
});

test("Terms, Shipping & Return Policy page has consistent Iraaitaa rules without placeholders", () => {
  const termsSource = readFrontendFile("src/app/terms/page.jsx");
  assert.ok(termsSource.includes("iraaitaa.com"));
  assert.ok(termsSource.includes("iraaitaa.org"));
  assert.ok(termsSource.includes("iraaitaa.online"));
  assert.ok(!termsSource.includes("LiLi Origin"));
  assert.ok(!termsSource.includes("[24 / 48]"));
  assert.ok(!termsSource.includes("[your WhatsApp / email]"));
  assert.ok(!termsSource.includes("24 day(s)"));
  assert.ok(termsSource.includes("3–4 working days"));
  assert.ok(termsSource.includes("4–7 working days"));
  assert.ok(termsSource.includes("10–12 working days"));
  assert.ok(termsSource.includes("₹999"));
  assert.ok(termsSource.includes("₹59"));
  assert.ok(termsSource.includes("₹50"));
  assert.ok(termsSource.includes("48 hours of delivery"));
  assert.ok(termsSource.includes("unboxing video"));
  assert.ok(termsSource.includes("we do not accept order cancellations"));
});

test("All WhatsApp enquiry entry points require Terms & Privacy consent", () => {
  const cartSource = readFrontendFile("src/components/cart/CartDrawer.jsx");
  assert.ok(cartSource.includes("PolicyConsentCheckbox"));
  assert.ok(cartSource.includes("validateWhatsAppConsent"));
  assert.ok(cartSource.includes("disabled={!agreedToPolicies}"));

  const gatedFiles = [
    "src/components/products/ProductActions.jsx",
    "src/components/home/EnquirySection.jsx",
    "src/components/home/PromoBanner.jsx",
    "src/components/layout/Footer.jsx",
    "src/app/contact/page.jsx",
    "src/app/events/page.jsx",
    "src/app/not-found.jsx",
    "src/app/maintenance/page.jsx",
    "src/app/terms/page.jsx",
  ];

  for (const relPath of gatedFiles) {
    const content = readFrontendFile(relPath);
    assert.ok(
      content.includes("WhatsAppConsentButton"),
      `${relPath} must gate WhatsApp enquiries with WhatsAppConsentButton`
    );
  }
});

test("HomePage removes PromoBanner and updates Best-Selling, Occasions, and Brand Benefits copy", () => {
  const homeSource = readFrontendFile("src/app/page.jsx");
  assert.ok(!homeSource.includes("PromoBanner"));
  assert.ok(
    !homeSource.includes(
      "Most-requested silhouettes in 18K gold, 22K bridal craftsmanship, and 925 sterling silver."
    )
  );
  assert.ok(
    homeSource.includes(
      "Most requested Dainty, minimalist silhouettes, Versatile layering potential, Lightweight comfort in all anti tarnish jewellery"
    )
  );

  const collectionsSource = readFrontendFile("src/data/collections.js");
  assert.ok(collectionsSource.includes('title: "Everyday Office Wear"'));
  assert.ok(collectionsSource.includes('title: "Gym & Swim-Proof"'));
  assert.ok(collectionsSource.includes('title: "Date Night"'));
  assert.ok(collectionsSource.includes('title: "Festive/Ethnic"'));
  assert.ok(!collectionsSource.includes('title: "Wedding & Bridal"'));
  assert.ok(!collectionsSource.includes('title: "Everyday Elegance"'));
  assert.ok(!collectionsSource.includes('title: "Festive Celebrations"'));
  assert.ok(!collectionsSource.includes('title: "Thoughtful Gifting"'));

  assert.ok(
    collectionsSource.includes('title: "Enduring Anti-Tarnish Finish"')
  );
  assert.ok(
    collectionsSource.includes('title: "Waterproof & Sweat-Resistant"')
  );
  assert.ok(
    collectionsSource.includes('title: "Skin-Safe & Hypoallergenic"')
  );
  assert.ok(
    collectionsSource.includes('title: "Signature Keepsake Packaging"')
  );
  assert.ok(!collectionsSource.includes('title: "Artisanal Precision"'));
  assert.ok(!collectionsSource.includes('title: "Transparent Specifications"'));
  assert.ok(
    !collectionsSource.includes('title: "Personal Jewellery Concierge"')
  );
});

test("ProductsPage and HomePage New Arrivals subtitle reflect updated anti-tarnish copy", () => {
  const productsSource = readFrontendFile("src/app/products/page.jsx");
  assert.ok(
    !productsSource.includes(
      "Explore handcrafted 18K and 22K gold pieces alongside luminous 925"
    )
  );
  const normalizedProducts = productsSource.replace(/\s+/g, " ");
  assert.ok(
    normalizedProducts.includes(
      "Everyday gold that stays golden. Explore water-resistant, anti-tarnish pieces crafted for effortless layering and lasting shine. Filter by category, availability, or price."
    )
  );

  const homeSource = readFrontendFile("src/app/page.jsx");
  assert.ok(
    !homeSource.includes(
      "Freshly crafted rings, pendant chains, earrings, and silver keepsakes added to the atelier."
    )
  );
  assert.ok(
    homeSource.includes(
      "Meet IRAAITAA’s anti-tarnish essentials—waterproof, sweat-proof, and crafted to keep shining through your busiest days and brightest nights"
    )
  );
});

test("Homepage sections use compact responsive vertical spacing on mobile and laptop", () => {
  const categorySource = readFrontendFile("src/components/home/CategoryShowcase.jsx");
  assert.ok(categorySource.includes("pt-4 pb-3 sm:pt-6 sm:pb-4 lg:pt-7 lg:pb-4"));
  assert.ok(!categorySource.includes("py-8 sm:py-14 lg:py-16"));

  const showcaseSource = readFrontendFile("src/components/home/ProductShowcaseSection.jsx");
  assert.ok(showcaseSource.includes("py-4 sm:py-6 lg:py-8"));
  assert.ok(!showcaseSource.includes("py-10 sm:py-16 lg:py-20"));

  const occasionSource = readFrontendFile("src/components/home/OccasionSection.jsx");
  assert.ok(occasionSource.includes("py-5 sm:py-7 lg:py-9"));
  assert.ok(!occasionSource.includes("py-14 sm:py-20"));

  const storySource = readFrontendFile("src/components/home/BrandStorySection.jsx");
  assert.ok(storySource.includes("py-5 sm:py-7 lg:py-9"));
  assert.ok(!storySource.includes("py-14 sm:py-20"));

  const benefitsSource = readFrontendFile("src/components/home/BrandBenefitsSection.jsx");
  assert.ok(benefitsSource.includes("py-5 sm:py-7 lg:py-8"));
  assert.ok(!benefitsSource.includes("py-12 sm:py-16"));

  const enquirySource = readFrontendFile("src/components/home/EnquirySection.jsx");
  assert.ok(enquirySource.includes("py-5 sm:py-7 lg:py-8"));
  assert.ok(!enquirySource.includes("py-14 sm:py-16"));

  const gallerySource = readFrontendFile("src/components/home/GallerySection.jsx");
  assert.ok(gallerySource.includes("py-5 sm:py-7 lg:py-9"));
  assert.ok(!gallerySource.includes("py-14 sm:py-20"));

  const homeSource = readFrontendFile("src/app/page.jsx");
  assert.ok(homeSource.includes("pt-4 pb-3 sm:pt-6 sm:pb-4 lg:pt-7 lg:pb-4"));
  assert.ok(homeSource.includes("py-4 sm:py-6 lg:py-8"));
});

test("Footer removes Facebook and renders Instagram with logo", () => {
  const siteSource = readFrontendFile("src/config/site.js");
  assert.ok(!siteSource.includes("Facebook"));
  assert.ok(!siteSource.includes("facebook.com"));
  assert.ok(siteSource.includes("Instagram"));

  const footerSource = readFrontendFile("src/components/layout/Footer.jsx");
  assert.ok(footerSource.includes('item.label === "Instagram"'));
  assert.ok(footerSource.includes("<svg"));
  assert.ok(footerSource.includes("viewBox=\"0 0 24 24\""));
});

test("Homepage updates section titles and removes All Collections link from Shop by Category", () => {
  const categorySource = readFrontendFile("src/components/home/CategoryShowcase.jsx");
  assert.ok(!categorySource.includes("All Collections"));
  assert.ok(categorySource.includes('title="Shop by Category"'));

  const homeSource = readFrontendFile("src/app/page.jsx");
  assert.ok(!homeSource.includes("New Arrivals"));
  assert.ok(!homeSource.includes("Best-Selling Pieces"));
  assert.ok(!homeSource.includes("Explore Best Sellers"));
  assert.ok(homeSource.includes('title="Just Landed"'));
  assert.ok(homeSource.includes('title="Client Favourites"'));

  const occasionSource = readFrontendFile("src/components/home/OccasionSection.jsx");
  assert.ok(!occasionSource.includes("Shop by Occasion"));
  assert.ok(occasionSource.includes('title="Curated Moments"'));
});

test("GallerySection updates subtitle, uses 4-column layout with 4 images, and footer removes bridal sets", async () => {
  const gallerySource = readFrontendFile("src/components/home/GallerySection.jsx");
  assert.ok(
    !gallerySource.includes(
      "Explore close-up textures, daily stacks, and bridal silhouettes from our studio lookbook."
    )
  );
  assert.ok(gallerySource.includes("Made for Everyday, Wear It Everywhere."));
  assert.ok(
    gallerySource.includes(
      "Explore sleek, minimalist stainless steel pieces, daily stacks styling to everyday durability."
    )
  );
  assert.ok(gallerySource.includes("lg:grid-cols-4"));
  assert.ok(!gallerySource.includes("lg:grid-cols-6"));

  const collectionsSource = readFrontendFile("src/data/collections.js");
  assert.ok(collectionsSource.includes("/images/gallery-everyday-stack.jpg"));
  assert.ok(collectionsSource.includes("/images/gallery-gold-hoops.jpg"));
  assert.ok(collectionsSource.includes("/images/gallery-sculptural-earrings.jpg"));
  assert.ok(collectionsSource.includes("/images/gallery-layered-necklaces.jpg"));
  assert.ok(!collectionsSource.includes("id: \"gal-5\""));
  assert.ok(!collectionsSource.includes("id: \"gal-6\""));

  for (const filename of [
    "gallery-everyday-stack.jpg",
    "gallery-gold-hoops.jpg",
    "gallery-sculptural-earrings.jpg",
    "gallery-layered-necklaces.jpg",
  ]) {
    assert.ok(
      fs.existsSync(path.join(frontendRoot, "public/images", filename)),
      `${filename} must exist in public/images`
    );
  }

  const { siteConfig } = await import("../src/config/site.js");
  assert.equal(
    siteConfig.brand.description,
    "Timeless, high-quality, anti-tarnish fine jewellery crafted for everyday luxury — rings, earrings, necklaces, bracelets, bangles, and pendants."
  );
  assert.ok(!siteConfig.brand.description.includes("bridal sets"));
});

test("Curated Moments Festive/Ethnic card uses the updated occasion image", () => {
  const collectionsSource = readFrontendFile("src/data/collections.js");
  assert.ok(collectionsSource.includes("/images/occasion-festive-ethnic.jpg"));
  assert.ok(!collectionsSource.includes("/images/cat-bangles.jpg"));
  assert.ok(
    fs.existsSync(
      path.join(frontendRoot, "public/images", "occasion-festive-ethnic.jpg")
    )
  );
});

test("Our Story (/about) replaces atelier photo with Mikita Patel and Virali Shah portraits", () => {
  const aboutSource = readFrontendFile("src/app/about/page.jsx");
  assert.ok(!aboutSource.includes("/images/brand-story-atelier.jpg"));
  assert.ok(aboutSource.includes("/images/founder-mikita-patel.jpg"));
  assert.ok(aboutSource.includes("/images/founder-virali-shah.jpg"));
  assert.ok(aboutSource.includes("Mikita Patel"));
  assert.ok(aboutSource.includes("Virali Shah"));

  for (const filename of [
    "founder-mikita-patel.jpg",
    "founder-virali-shah.jpg",
  ]) {
    assert.ok(
      fs.existsSync(path.join(frontendRoot, "public/images", filename)),
      `${filename} must exist in public/images`
    );
  }
});

test("Events navigation, Past Events page, and Admin Events selector enforce 2-option menu and limits", () => {
  const headerSource = readFrontendFile("src/components/layout/HeaderClient.jsx");
  assert.ok(headerSource.includes("ROUTES.EVENTS"));
  assert.ok(headerSource.includes("ROUTES.PAST_EVENTS"));
  assert.ok(headerSource.includes("Upcoming Events"));
  assert.ok(headerSource.includes("Past Events"));

  const upcomingSource = readFrontendFile("src/app/events/page.jsx");
  assert.ok(upcomingSource.includes("EventsViewTabs"));

  const pastSource = readFrontendFile("src/app/events/past/page.jsx");
  assert.ok(pastSource.includes("EventsViewTabs"));
  assert.ok(pastSource.includes("getPastEventsSafe"));
  assert.ok(pastSource.includes("WhatsAppConsentButton"));

  const adminManagerSource = readFrontendFile(
    "src/components/admin/AdminEventsManager.jsx"
  );
  assert.ok(adminManagerSource.includes("AdminPastEventsPanel"));
  assert.ok(adminManagerSource.includes("Upcoming Events"));
  assert.ok(adminManagerSource.includes("Past Events"));

  const adminPastPanelSource = readFrontendFile(
    "src/components/admin/AdminPastEventsPanel.jsx"
  );
  assert.ok(adminPastPanelSource.includes("MAX_PAST_EVENT_LOCATIONS = 5"));
  assert.ok(adminPastPanelSource.includes("MAX_PAST_EVENT_PHOTOS = 2"));
  assert.ok(adminPastPanelSource.includes("/api/admin/events/past"));
});

test("Category fallback data and seed use the updated collection descriptions", async () => {
  const { categoriesData } = await import("../src/data/categories.js");
  const expected = {
    earrings:
      "Anti-tarnish earrings are designed to resist the dulling, oxidation, and color shift caused by air, sweat, and humidity—so you all get everyday shine without constant polishing.",
    neckpiece:
      "Forget taking your jewelry off before every hand wash, workout, or humid commute. Crafted with an advanced anti-tarnish finish over a durable, skin-friendly base, this necklace is made to resist fading, dulling, and green-skin reactions.",
    rings:
      "Built for daily wear without the usual green-finger or dulling drama. Crafted on a durable base with a protective finish—like 18K gold plating over 316L stainless steel—these rings hold their shine from desk hours to evening plans, whether worn solo or stacked.",
    bracelets:
      "Built for real life, this bracelet pairs a durable base with a protective finish that resists dulling and darkening. Wear it solo for a clean minimalist look or layer it with your favourite watch or bangles.",
    kada:
      "A classic kada upgraded for everyday durability. Forged from solid, heavy-gauge stainless steel with a scratch-resistant finish, this piece is built to handle daily wear without losing its edge or color. Whether you prefer a clean, polished band or a textured, heavyweight cuff, it brings understated confidence to both casual tees and tailored ethnic wear.",
  };

  for (const [slug, desc] of Object.entries(expected)) {
    const match = categoriesData.find((c) => c.slug === slug);
    assert.ok(match, `Missing category ${slug} in categoriesData`);
    assert.equal(match.description, desc);
  }
});

test("Anti-Tarnish Jewellery page, homepage section, navigation, footer, product page, and SEO are wired", async () => {
  const { ROUTES } = await import("../src/config/routes.js");
  assert.equal(ROUTES.ANTI_TARNISH, "/anti-tarnish-jewellery");

  const {
    ANTI_TARNISH_BENEFITS,
    ANTI_TARNISH_CONTENT,
    isAntiTarnishProduct,
  } = await import("../src/data/antiTarnish.js");
  assert.equal(ANTI_TARNISH_BENEFITS.length, 6);
  assert.equal(ANTI_TARNISH_CONTENT.title, "Anti-Tarnish Jewellery");
  assert.equal(
    ANTI_TARNISH_CONTENT.whatIs.heading,
    "What Is Anti-Tarnish Jewellery?"
  );
  assert.equal(
    ANTI_TARNISH_CONTENT.materials.heading,
    "Materials & Craftsmanship"
  );

  assert.equal(
    isAntiTarnishProduct({ category: { slug: "neckpiece" }, name: "Pendant" }),
    true
  );
  assert.equal(
    isAntiTarnishProduct({ category: { slug: "navratri" }, name: "Oxidised Drops" }),
    false
  );
  assert.equal(
    isAntiTarnishProduct({
      category: { slug: "navratri" },
      customTags: ["Anti-Tarnish"],
    }),
    true
  );

  const pageSource = readFrontendFile("src/app/anti-tarnish-jewellery/page.jsx");
  assert.ok(pageSource.includes("ANTI_TARNISH_CONTENT.whatIs.heading"));
  assert.ok(pageSource.includes("ANTI_TARNISH_CONTENT.materials.heading"));
  assert.ok(pageSource.includes("Key Benefits"));
  assert.ok(pageSource.includes("ANTI_TARNISH_BENEFITS"));
  assert.ok(pageSource.includes("buildPageMetadata"));

  const headerSource = readFrontendFile("src/components/layout/HeaderClient.jsx");
  assert.ok(headerSource.includes("Know Your Jewellery"));
  assert.ok(headerSource.includes("ROUTES.ANTI_TARNISH"));

  const footerSource = readFrontendFile("src/components/layout/Footer.jsx");
  assert.ok(footerSource.includes("Anti-Tarnish Jewellery"));
  assert.ok(footerSource.includes("ROUTES.ANTI_TARNISH"));

  const homeSource = readFrontendFile("src/app/page.jsx");
  assert.ok(homeSource.includes("LuxuryThatLastsSection"));

  const luxurySource = readFrontendFile("src/components/home/LuxuryThatLastsSection.jsx");
  assert.ok(luxurySource.includes("Luxury That Lasts"));
  assert.ok(luxurySource.includes("Discover Anti-Tarnish Jewellery"));

  const productSource = readFrontendFile("src/app/products/[slug]/page.jsx");
  assert.ok(productSource.includes("isAntiTarnishProduct"));
  assert.ok(productSource.includes("Learn More About Anti-Tarnish Jewellery"));

  const sitemapSource = readFrontendFile("src/app/sitemap.js");
  assert.ok(sitemapSource.includes("ROUTES.ANTI_TARNISH"));

  const robotsSource = readFrontendFile("src/app/robots.js");
  assert.ok(robotsSource.includes("/anti-tarnish-jewellery"));
});

test("HeaderSearch placeholder removes 18K and Bridal Sets and includes Rings and Kada", () => {
  const searchSource = readFrontendFile("src/components/search/HeaderSearch.jsx");
  assert.ok(!searchSource.includes("18K Necklaces"));
  assert.ok(!searchSource.includes("18K gold"));
  assert.ok(!searchSource.includes("Bridal Sets"));
  assert.ok(searchSource.includes('Search "Rings"'));
  assert.ok(searchSource.includes('Search "Kada"'));
});

test("ProductDescription highlights Styling Note in bold and splits paragraphs", async () => {
  const { parseProductDescription } = await import(
    "../src/utils/formatDescription.js"
  );
  const parsed = parseProductDescription(
    "Delicate gold bracelet.\n\nStyling Note: Pair with fine chain bracelets."
  );
  assert.equal(parsed.length, 2);
  assert.deepEqual(parsed[0], [
    { text: "Delicate gold bracelet.", isHighlighted: false },
  ]);
  assert.deepEqual(parsed[1], [
    { text: "Styling Note:", isHighlighted: true },
    { text: " Pair with fine chain bracelets.", isHighlighted: false },
  ]);

  const descSource = readFrontendFile(
    "src/components/products/ProductDescription.jsx"
  );
  assert.ok(descSource.includes("<strong"));
  assert.ok(descSource.includes("font-semibold text-ink"));

  const productPageSource = readFrontendFile(
    "src/app/products/[slug]/page.jsx"
  );
  assert.ok(productPageSource.includes("<ProductDescription"));
});
