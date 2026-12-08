export const DEFAULT_HERO_IMAGES = [
  {
    imageUrl: "/images/hero-main.jpg",
    altText:
      "Handcrafted 18K gold diamond layered necklaces and solitaire ring worn against cream silk",
  },
  {
    imageUrl: "/images/editorial-flatlay.jpg",
    altText:
      "Curated everyday anti-tarnish gold and sterling silver jewellery flatlay",
  },
  {
    imageUrl: "/images/occasion-bridal.jpg",
    altText:
      "Timeless fine jewellery silhouettes crafted for celebrations and everyday wear",
  },
];

export function normalizeHeroImages(heroImages) {
  const list = Array.isArray(heroImages) ? heroImages : [];
  return DEFAULT_HERO_IMAGES.map((fallback, index) => {
    const item = list[index];
    const imageUrl =
      typeof item?.imageUrl === "string" && item.imageUrl.trim()
        ? item.imageUrl.trim()
        : fallback.imageUrl;
    const altText =
      typeof item?.altText === "string" && item.altText.trim()
        ? item.altText.trim()
        : fallback.altText;
    return { imageUrl, altText };
  });
}
