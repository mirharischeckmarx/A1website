import type { MetadataRoute } from "next";

const SITE_URL = "https://a1tecno.com";

// Update these when the corresponding content materially changes.
// (A per-request `new Date()` tells crawlers every page changes constantly.)
const SITE_UPDATED = "2026-09-27";
const LEGAL_UPDATED = "2026-09-26"; // matches LEGAL_LAST_UPDATED in LegalShell

export default function sitemap(): MetadataRoute.Sitemap {

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: SITE_UPDATED,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/about`,
      lastModified: SITE_UPDATED,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/services`,
      lastModified: SITE_UPDATED,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/solutions`,
      lastModified: SITE_UPDATED,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/technology`,
      lastModified: SITE_UPDATED,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/cases`,
      lastModified: SITE_UPDATED,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/contact`,
      lastModified: SITE_UPDATED,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    ...["privacy", "terms", "cookies"].map((slug) => ({
      url: `${SITE_URL}/${slug}`,
      lastModified: LEGAL_UPDATED,
      changeFrequency: "yearly" as const,
      priority: 0.3,
    })),
  ];

  const servicePages = [
    "managed-services",
    "network-security-assessment",
    "network-security-solutions",
    "application-security-assessment",
    "application-security-solutions",
    "cloud-security-solutions",
    "data-security-solutions",
    "information-security-solutions",
    "quality-technology-services",
    "sap-iot-security-assessment",
  ].map((slug) => ({
    url: `${SITE_URL}/services/${slug}`,
    lastModified: SITE_UPDATED,
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  return [...staticPages, ...servicePages];
}
