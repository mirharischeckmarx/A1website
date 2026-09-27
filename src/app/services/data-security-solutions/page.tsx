import type { Metadata } from "next";
import ServiceDetailLayout from "@/components/sections/ServiceDetailLayout";
import { BreadcrumbJsonLd, ServiceJsonLd } from "@/components/seo/JsonLd";
import { pageMetadata } from "@/lib/seo/pageMetadata";

export const metadata: Metadata = pageMetadata({
  path: "/services/data-security-solutions",
  title: "Data Security: DLP & Data Classification",
  description:
    "Data discovery and classification, DLP, secure web gateway and content filtering, and configuration management to protect PII, PHI and PCI data.",
  ogDescription: "Protect sensitive data with classification, DLP, web filtering and configuration management.",
  image: "/og/data-security-solutions.png",
});

export default function DataSecuritySolutionsPage() {
  return (
    <>
      <BreadcrumbJsonLd items={[{ name: "Home", url: "/" }, { name: "Services", url: "/services" }, { name: "Data Security Solutions", url: "/services/data-security-solutions" }]} />
      <ServiceJsonLd name="Data Security Solutions" description="DLP, automated classification, configuration management, and compliance-driven data governance." url="/services/data-security-solutions" />
      <ServiceDetailLayout
      tag="// DATA SECURITY SOLUTIONS"
      title="Data Security Solutions"
      subtitle="CONFIGURATION / FILTERING / CLASSIFICATION"
      description="We help you find, classify and protect sensitive data with DLP, classification and web-gateway controls — supporting your regulatory obligations and data-governance programme."
      visualization="data-security"
      subServices={[
        {
          title: "Configuration Management",
          description:
            "Automated configuration management and drift detection across your infrastructure. Ensure every system maintains its security baseline with continuous monitoring and auto-remediation.",
          features: [
            "Infrastructure-as-code security scanning",
            "Configuration drift detection and alerting",
            "Auto-remediation workflows",
            "Compliance baseline enforcement (CIS, NIST, DISA STIG)",
          ],
        },
        {
          title: "URL/Content Filtering & Gateway",
          description:
            "Secure web gateway and content filtering solutions that protect users from malicious websites, enforce acceptable use policies, and prevent data exfiltration via web channels.",
          features: [
            "Category-based URL filtering",
            "SSL/TLS inspection for encrypted traffic",
            "Cloud-delivered secure web gateway",
            "Data exfiltration prevention via web channels",
          ],
        },
        {
          title: "Data Classification Solution",
          description:
            "Automated data discovery and classification across structured and unstructured data stores. Identify sensitive data (PII, PHI, PCI), apply labels, and enforce handling policies.",
          features: [
            "Automated sensitive data discovery (PII, PHI, PCI)",
            "Rule- and ML-assisted classification and labelling",
            "Policy-based data handling enforcement",
            "Integration with DLP and encryption solutions",
          ],
        },
      ]}
    />
    </>
  );
}
