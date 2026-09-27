import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/pageMetadata";

const base = pageMetadata({
  path: "/services",
  title: "Cybersecurity Services for Enterprises",
  description:
    "Network, cloud, application and data security from A1 Technology: assessments, SIEM/SOAR, DLP, managed detection & response and SLA-backed support.",
  ogDescription: "Security assessments, network, cloud, application and data security, and managed detection & response.",
  image: "/og/services.png",
  imageAlt: "A1 Technology cybersecurity services",
});

// A plain-string title here would reset the root "%s | A1 Technology" template
// for every /services/* page, so re-declare it for the subpages.
export const metadata: Metadata = {
  ...base,
  title: { default: "Cybersecurity Services for Enterprises", template: "%s | A1 Technology" },
};

// FAQ content + FAQPage JSON-LD live on /services only (src/app/services/ServicesFaq.tsx),
// so structured data always matches visible content and isn't repeated on subpages.
export default function ServicesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
