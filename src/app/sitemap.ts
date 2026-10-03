import type { MetadataRoute } from "next";
import { isPublicSite, siteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  return isPublicSite ? [{ url: new URL("/tentang", siteUrl).href }] : [];
}
