import type { MetadataRoute } from "next";
import { isPublicSite, siteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  return isPublicSite
    ? ["/", "/tentang", "/cara-pakai", "/kebijakan-privasi", "/changelog"].map((path) => ({
        url: new URL(path, siteUrl).href,
      }))
    : [];
}
