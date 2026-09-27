/** Canonical list of A1 Technology service pages (src/app/services/<slug>). */

export type ServiceCategory = "Solutions" | "Assessments" | "Services";

export type Service = {
  slug: string;
  title: string;
  description: string;
  category: ServiceCategory;
};

export const services: Service[] = [
  {
    slug: "network-security-solutions",
    title: "Network Security Solutions",
    description:
      "Network management, anti-ransomware defence, DNS/DHCP security, vulnerability management and endpoint protection.",
    category: "Solutions",
  },
  {
    slug: "information-security-solutions",
    title: "Information Security Solutions",
    description:
      "SIEM, SOAR automation, user behaviour analytics, cyber risk scoring, encryption and threat hunting.",
    category: "Solutions",
  },
  {
    slug: "data-security-solutions",
    title: "Data Security Solutions",
    description:
      "DLP, automated data classification, secure web gateway and configuration management for PII, PHI and PCI data.",
    category: "Solutions",
  },
  {
    slug: "cloud-security-solutions",
    title: "Cloud Security Solutions",
    description:
      "CASB, CNAPP, CSPM, workload protection, IAM and zero trust architecture across AWS, Azure and GCP.",
    category: "Solutions",
  },
  {
    slug: "application-security-solutions",
    title: "Application Security Solutions",
    description:
      "Secure SDLC: source code audits, mobile app security and web application testing from code to cloud.",
    category: "Solutions",
  },
  {
    slug: "network-security-assessment",
    title: "Network Security Assessment",
    description:
      "VAPT, wireless testing, architecture review, server hardening and Active Directory audits aligned to CIS/NIST.",
    category: "Assessments",
  },
  {
    slug: "application-security-assessment",
    title: "Application Security Assessment",
    description:
      "Cloud configuration review, source code audit, mobile app testing and OWASP Top 10 web penetration testing.",
    category: "Assessments",
  },
  {
    slug: "sap-iot-security-assessment",
    title: "SAP & IoT Security Assessment",
    description:
      "SAP vulnerability assessment and penetration testing, ABAP code review, database security and IoT firmware analysis.",
    category: "Assessments",
  },
  {
    slug: "managed-services",
    title: "Managed Security Services",
    description:
      "Deployment, SLA-backed monitoring and support, SIEM/SOAR operations, vulnerability management and staff augmentation.",
    category: "Services",
  },
  {
    slug: "quality-technology-services",
    title: "Quality Technology Services",
    description:
      "Quality engineering, full-stack observability, AIOps, AI engineering and business process automation.",
    category: "Services",
  },
];

export const serviceHref = (slug: string) => `/services/${slug}`;
