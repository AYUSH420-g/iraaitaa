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
      host: baseUrl,
    };
  }

  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/products",
          "/collections",
          "/events",
          "/anti-tarnish-jewellery",
          "/about",
          "/contact",
          "/images/",
          "/uploads/",
        ],
        disallow: ["/admin", "/admin/", "/api/", "/maintenance", "/search"],
      },
      {
        userAgent: "Googlebot",
        allow: ["/", "/images/", "/uploads/"],
        disallow: ["/admin", "/admin/", "/api/", "/maintenance", "/search"],
      },
      {
        userAgent: "Googlebot-Image",
        allow: ["/images/", "/uploads/"],
        disallow: ["/admin", "/api/"],
      },
      {
        userAgent: "Bingbot",
        allow: ["/"],
        disallow: ["/admin", "/admin/", "/api/", "/maintenance", "/search"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
