import { LandingPage } from "@/features/public/landing-page";
import { SiteStructuredData } from "@/features/public/site-structured-data";
import { publicPageMetadata, siteDescription } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const metadata = publicPageMetadata(
  "/",
  "Jatahin — Budget harian sampai gajian",
  siteDescription,
);

export default function PublicHome() {
  return <><SiteStructuredData /><LandingPage /></>;
}
