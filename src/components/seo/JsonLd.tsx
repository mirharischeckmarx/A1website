import {
  offices,
  HQ_OFFICE,
  PRIMARY_EMAIL,
  PRIMARY_PHONE,
  OFFICE_DAYS,
  OFFICE_HOURS_OPENS,
  OFFICE_HOURS_CLOSES,
  schemaPhone,
} from "@/data/offices";
import { SITE_URL, SITE_NAME, ORG_ID, FOUNDING_YEAR } from "@/data/site";
import { services } from "@/data/services";

type JsonLdProps = { data: Record<string, unknown> };

/** Safely serialize JSON for inline <script> — prevents </script> breakout (CWE-79). */
export function safeJson(obj: unknown): string {
  return JSON.stringify(obj)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

export default function JsonLd({ data }: JsonLdProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: safeJson(data) }}
    />
  );
}

const areaServed = offices.map((o) => ({ "@type": "Country", name: o.countryName }));

/** schema.org PostalAddress for an office from src/data/offices.ts */
export function postalAddress(o: (typeof offices)[number]) {
  return {
    "@type": "PostalAddress",
    ...o.postal,
    addressCountry: o.countryCode,
  };
}

export function BreadcrumbJsonLd({
  items,
}: {
  items: { name: string; url: string }[];
}) {
  const data = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: `${SITE_URL}${item.url}`,
    })),
  };
  return <JsonLd data={data} />;
}

export function ServiceJsonLd({
  name,
  description,
  url,
}: {
  name: string;
  description: string;
  url: string;
}) {
  const data = {
    "@context": "https://schema.org",
    "@type": "Service",
    name,
    description,
    url: `${SITE_URL}${url}`,
    provider: { "@id": ORG_ID },
    areaServed,
  };
  return <JsonLd data={data} />;
}

export function FAQJsonLd({
  faqs,
}: {
  faqs: { question: string; answer: string }[];
}) {
  const data = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
  return <JsonLd data={data} />;
}

/**
 * ProfessionalService node for the contact page. It references the single
 * root Organization (rendered in app/layout.tsx) via its "@id".
 */
export function LocalBusinessJsonLd() {
  const data = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": `${SITE_URL}/contact#business`,
    name: SITE_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/logo.png`,
    image: `${SITE_URL}/og-image.png`,
    description:
      "Enterprise cybersecurity, IT solutions, cloud security and digital transformation services.",
    foundingDate: String(FOUNDING_YEAR),
    parentOrganization: { "@id": ORG_ID },
    telephone: schemaPhone(PRIMARY_PHONE),
    email: PRIMARY_EMAIL,
    address: postalAddress(HQ_OFFICE),
    areaServed,
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: [...OFFICE_DAYS],
      opens: OFFICE_HOURS_OPENS,
      closes: OFFICE_HOURS_CLOSES,
    },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Cybersecurity Services",
      itemListElement: services.map((svc) => ({
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: svc.title,
          url: `${SITE_URL}/services/${svc.slug}`,
        },
      })),
    },
  };
  return <JsonLd data={data} />;
}
