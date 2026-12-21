import type { FaqItem } from "./faq-data";
import { siteConfig, siteUrl } from "./site-config";

export function jsonLdProps(data: unknown) {
  return {
    type: "application/ld+json" as const,
    dangerouslySetInnerHTML: {
      // "<" va neutralizzato: un "</script>" nei testi chiuderebbe il tag.
      __html: JSON.stringify(data).replace(/</g, "\\u003c"),
    },
  };
}

export function buildServiceJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: siteConfig.name,
    description: siteConfig.description,
    url: siteUrl,
    serviceType: "Risposta ai contatti per concessionarie auto",
    areaServed: [
      { "@type": "City", name: "Catania" },
      { "@type": "AdministrativeArea", name: "Sicilia orientale" },
    ],
    audience: { "@type": "BusinessAudience", name: "Concessionarie e rivenditori di auto" },
  };
}

export function buildFaqJsonLd(faqs: FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}
