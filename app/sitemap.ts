import type { MetadataRoute } from "next";
import { agencies } from "@/data/agencies";
import { cities } from "@/data/cities";
import { knowledgeArticleIndex } from "@/data/knowledge-articles";
import { referenceProfileSlugs } from "@/data/reference-routes";
import { businessTools } from "@/data/business-tools";
import { marketplaceCategories } from "@/data/marketplace-categories";

const baseUrl = "http://localhost:3000";

/**
 * Public routes only. Account pages (/mina-uppdrag, /byra/*, /logga-in) are
 * per-device demo views with noindex and are deliberately left out.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const staticPaths = ["", "/sok-byra", "/fa-offert", "/priskalkylator", "/priser", "/kunskapsbanken", "/verktyg", "/anslut-foretag", "/for-manga-kunder", "/uppdrag", "/for-byraer", "/integritetspolicy", "/anvandningsvillkor", "/cookies"];
  return [
    ...staticPaths.map((path) => ({ url: `${baseUrl}${path}`, lastModified: new Date(), changeFrequency: "weekly" as const, priority: path === "" ? 1 : .7 })),
    ...marketplaceCategories.map((category) => ({ url: `${baseUrl}/uppdrag/${category.slug}`, lastModified: new Date(), changeFrequency: "weekly" as const, priority: .8 })),
    ...marketplaceCategories.flatMap((category) => cities.map((city) => ({ url: `${baseUrl}/uppdrag/${category.slug}/${city.slug}`, lastModified: new Date(), changeFrequency: "weekly" as const, priority: .6 }))),
    ...businessTools.map((tool) => ({ url: `${baseUrl}/verktyg/${tool.slug}`, lastModified: new Date(), changeFrequency: "monthly" as const, priority: .7 })),
    ...cities.map((city) => ({ url: `${baseUrl}/redovisningsbyra/${city.slug}`, lastModified: new Date(), changeFrequency: "weekly" as const, priority: .8 })),
    ...agencies.map((agency) => ({ url: `${baseUrl}/foretag/${agency.slug}`, lastModified: new Date(), changeFrequency: "monthly" as const, priority: .6 })),
    ...referenceProfileSlugs.map((slug) => ({ url: `${baseUrl}/foretag/${slug}`, lastModified: new Date(), changeFrequency: "monthly" as const, priority: .4 })),
    ...knowledgeArticleIndex.map((article) => ({ url: `${baseUrl}/kunskapsbanken/${article.slug}`, lastModified: new Date(), changeFrequency: "monthly" as const, priority: .6 })),
  ];
}
