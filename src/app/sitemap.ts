import type { MetadataRoute } from "next";

import { comparePath, comparisons } from "@/lib/compare";
import { guidePath, guides } from "@/lib/guides";
import { articlePath, newsroomArticles } from "@/lib/newsroom";
import { publicPages } from "@/lib/public-pages";
import { getConfiguredSiteUrl } from "@/lib/site";

const MARKETING_LAST_MODIFIED = "2026-12-18";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getConfiguredSiteUrl() ?? "https://www.canvascope.org";

  const comparisonRoutes = comparisons.map((comparison) => ({
    path: comparePath(comparison),
    priority: 0.8,
    changeFrequency: "monthly" as const,
    lastModified: comparison.dateModified,
  }));

  const guideRoutes = guides.map((guide) => ({
    path: guidePath(guide),
    priority: 0.8,
    changeFrequency: "monthly" as const,
    lastModified: guide.dateModified,
  }));

  const articleRoutes = newsroomArticles.map((article) => ({
    path: articlePath(article),
    priority: article.date >= "2026-06-01" ? 0.68 : 0.58,
    changeFrequency: "monthly" as const,
    lastModified: article.date,
  }));

  return [
    ...publicPages.map((page) => ({ ...page, lastModified: MARKETING_LAST_MODIFIED })),
    ...comparisonRoutes,
    ...guideRoutes,
    ...articleRoutes,
  ].map((route) => ({
    url: `${baseUrl}${route.path}`,
    lastModified: new Date(`${route.lastModified}T00:00:00.000Z`),
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
