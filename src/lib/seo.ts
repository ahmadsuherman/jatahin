import type { Metadata } from "next";
import { z } from "zod";

const configuredUrl = process.env.SITE_URL?.trim();
const siteUrlSchema = z.url().refine((value) => {
  const url = new URL(value);
  return (
    ["https:", "http:"].includes(url.protocol) && !url.username && !url.password
  );
}, "SITE_URL harus berupa URL HTTP atau HTTPS tanpa kredensial.");
const parsed = siteUrlSchema.safeParse(
  configuredUrl || "http://localhost:3000",
);
if (!parsed.success)
  throw new Error(
    "SITE_URL tidak valid. Gunakan origin website, misalnya https://domain-milikmu.id.",
  );

export const siteUrl = new URL(new URL(parsed.data).origin);
export const isPublicSite =
  Boolean(configuredUrl) &&
  !["localhost", "127.0.0.1", "0.0.0.0", "[::1]"].includes(siteUrl.hostname) &&
  !siteUrl.hostname.endsWith(".localhost");
export const siteDescription =
  "Atur budget harian dari gajian ke gajian. Buat rencana pengeluaran rutin, catat pembayaran aktual, dan pantau jatah aman per hari bersama Jatahin.";
export const privateRobots = {
  index: false,
  follow: false,
} satisfies Metadata["robots"];

export function publicPageMetadata(
  path: string,
  title: string,
  description: string,
): Metadata {
  return {
    title: { absolute: title },
    description,
    robots: { index: isPublicSite, follow: true },
    alternates: { canonical: path },
    openGraph: {
      ...siteMetadata.openGraph,
      title,
      description,
      url: path,
    },
    twitter: { ...siteMetadata.twitter, title, description },
  };
}

export const siteMetadata: Metadata = {
  metadataBase: siteUrl,
  applicationName: "Jatahin",
  title: {
    default: "Jatahin — Budget harian sampai gajian",
    template: "%s · Jatahin",
  },
  description: siteDescription,
  robots: { index: isPublicSite, follow: true },
  openGraph: {
    type: "website",
    siteName: "Jatahin",
    locale: "id_ID",
    title: "Jatahin — Budget harian sampai gajian",
    description: siteDescription,
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Jatahin — Atur budget harian, tenang sampai gajian",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Jatahin — Budget harian sampai gajian",
    description: siteDescription,
    images: ["/opengraph-image"],
  },
};
