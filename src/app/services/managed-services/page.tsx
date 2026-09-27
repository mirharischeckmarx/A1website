import type { Metadata } from "next";
import ServiceDetailLayout from "@/components/sections/ServiceDetailLayout";
import { BreadcrumbJsonLd, ServiceJsonLd } from "@/components/seo/JsonLd";
import { pageMetadata } from "@/lib/seo/pageMetadata";

export const metadata: Metadata = pageMetadata({
  path: "/services/managed-services",
  title: "Managed Security Services & Support",
  description:
    "Managed security from A1 Technology: implementation, SLA-backed support, managed detection & response on SIEM/SOAR, and security staff augmentation.",
  ogDescription: "Implementation, SLA-backed support, managed detection & response and security staffing.",
  image: "/og/managed-services.png",
});

export default function ManagedServicesPage() {
  return (
    <>
      <BreadcrumbJsonLd items={[{ name: "Home", url: "/" }, { name: "Services", url: "/services" }, { name: "Managed Services", url: "/services/managed-services" }]} />
      <ServiceJsonLd name="Managed Security Services" description="Security implementation, SLA-backed support, managed detection and response, and cybersecurity staff augmentation." url="/services/managed-services" />
      <ServiceDetailLayout
      tag="// MANAGED SERVICES"
      title="Managed Services"
      subtitle="IMPLEMENTATION / SUPPORT / MONITORING / STAFFING"
      description="Free up your internal resources to focus on the business by letting us handle day-to-day security operations. Our managed services team supports you end to end — from deployment and SLA-backed support to managed detection & response."
      visualization="info-security"
      subServices={[
        {
          title: "Implementation Professional Services",
          description:
            "Security deployment by certified engineers. We design, deploy and configure your security stack with planned change windows to minimise disruption, and hand over full documentation.",
          features: [
            "Certified vendor-specific deployment engineers",
            "Architecture design and validation",
            "Migration from legacy security platforms",
            "Post-deployment tuning and optimization",
          ],
        },
        {
          title: "Advanced Support",
          description:
            "SLA-based annual maintenance with named support engineers providing onsite and remote assistance, preventive maintenance and incident support within agreed response times.",
          features: [
            "SLA-backed support tiers (Bronze/Silver/Gold/Platinum)",
            "Preventive maintenance schedules",
            "Onsite and remote incident response",
            "Quarterly health checks and reporting",
          ],
        },
        {
          title: "Monitoring & Management Services",
          description:
            "Managed detection and response delivered on next-gen SIEM and SOAR platforms, with security analytics, user behaviour analysis and automated incident-response playbooks, under an agreed SLA.",
          features: [
            "Next-gen SIEM monitoring with correlated alerting",
            "Security Analytics and User Behavior Analysis (UBA)",
            "SOAR-automated incident response playbooks",
            "Scheduled vulnerability assessment and penetration testing",
            "Multi-vendor security device management",
          ],
        },
        {
          title: "IT Staff Augmentation",
          description:
            "Skilled cybersecurity resource recruitment and placement for enterprise teams. We provide certified security analysts, architects, and engineers on flexible engagement models.",
          features: [
            "Pre-vetted security professionals",
            "Short-term and long-term placements",
            "Tier 1–3 analysts placed in your own SOC",
            "CISO-as-a-Service for growing enterprises",
          ],
        },
      ]}
    />
    </>
  );
}
