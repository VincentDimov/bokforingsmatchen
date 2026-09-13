import type { MetadataRoute } from "next";
import { agencies } from "@/data/agencies";
import { articles } from "@/data/articles";
import { cities } from "@/data/cities";
import { referenceArticleSlugs, referenceProfileSlugs } from "@/data/reference-routes";

const baseUrl = "http://localhost:3000";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPaths = ["", "/sok-byra", "/fa-offert", "/priskalkylator", "/priser", "/kunskapsbanken", "/anslut-foretag", "/for-manga-kunder", "/integritetspolicy", "/anvandningsvillkor", "/cookies"];
  return [
    ...staticPaths.map((path) => ({ url: `${baseUrl}${path}`, lastModified: new Date(), changeFrequency: "weekly" as const, priority: path === "" ? 1 : .7 })),
    ...cities.map((city) => ({ url: `${baseUrl}/redovisningsbyra/${city.slug}`, lastModified: new Date(), changeFrequency: "weekly" as const, priority: .8 })),
    ...agencies.map((agency) => ({ url: `${baseUrl}/foretag/${agency.slug}`, lastModified: new Date(), changeFrequency: "monthly" as const, priority: .6 })),
    ...referenceProfileSlugs.map((slug) => ({ url: `${baseUrl}/foretag/${slug}`, lastModified: new Date(), changeFrequency: "monthly" as const, priority: .4 })),
    ...articles.map((article) => ({ url: `${baseUrl}/kunskapsbanken/${article.slug}`, lastModified: new Date(article.publishedAt), changeFrequency: "monthly" as const, priority: .6 })),
    ...referenceArticleSlugs.map((slug) => ({ url: `${baseUrl}/kunskapsbanken/${slug}`, lastModified: new Date(), changeFrequency: "monthly" as const, priority: .4 })),
  ];
}
