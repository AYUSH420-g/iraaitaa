import { siteConfig } from "@/config/site";

export default function robots() {
  const baseUrl = siteConfig.urls.siteUrl;

  if (!siteConfig.seo.allowIndexing) {
    return {
      rules: [
        {
          userAgent: "*",
          disallow: "/",
        },
      ],
      sitemap: `${baseUrl}/sitemap.xml`,
    };
  }

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/maintenance"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
