import type { MetadataRoute } from "next";
import { publicPages } from "@/features/public/public-pages";
import { appRelease } from "@/lib/app-version";
import { isPublicSite, siteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  if (!isPublicSite) return [];
  const latestRelease = appRelease.releases[0]?.publishedAt;
  return publicPages.map((page) => {
    const updated = page.updated ?? latestRelease;
    return {
      url: new URL(page.path, siteUrl).href,
      ...(updated ? { lastModified: updated.length === 10 ? `${updated}T00:00:00+07:00` : updated } : {}),
    };
  });
}
