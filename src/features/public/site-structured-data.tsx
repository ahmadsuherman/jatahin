import { brand } from "@/lib/brand";
import { siteDescription, siteUrl } from "@/lib/seo";
import { contactEmail } from "./content/contact";
import { faqQuestions } from "./budget-faq-content";

const organizationId = new URL("/#organization", siteUrl).href;
const websiteId = new URL("/#website", siteUrl).href;

export function organizationNode() {
  return {
    "@type": "Organization",
    "@id": organizationId,
    name: brand.name,
    url: siteUrl.href,
    logo: new URL("/icons/jatahin-512.png", siteUrl).href,
    description: siteDescription,
    email: contactEmail,
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support",
      email: contactEmail,
      url: new URL("/kontak", siteUrl).href,
      availableLanguage: ["id"],
    },
  };
}

export function siteGraph() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      organizationNode(),
      {
        "@type": "WebSite",
        "@id": websiteId,
        name: brand.name,
        url: siteUrl.href,
        inLanguage: "id-ID",
        publisher: { "@id": organizationId },
      },
      {
        "@type": "WebApplication",
        name: brand.name,
        url: siteUrl.href,
        description: siteDescription,
        applicationCategory: "FinanceApplication",
        operatingSystem: "Web",
        browserRequirements: "Membutuhkan browser modern dengan JavaScript.",
        inLanguage: "id-ID",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "IDR" },
        publisher: { "@id": organizationId },
      },
    ],
  };
}

export function faqGraph() {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    url: new URL("/cara-pakai", siteUrl).href,
    inLanguage: "id-ID",
    mainEntity: faqQuestions.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replaceAll("<", "\\u003c") }}
    />
  );
}

export function SiteStructuredData() {
  return <JsonLd data={siteGraph()} />;
}
