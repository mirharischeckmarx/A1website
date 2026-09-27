import type { Metadata } from "next";
import ServiceDetailLayout from "@/components/sections/ServiceDetailLayout";
import { BreadcrumbJsonLd, ServiceJsonLd } from "@/components/seo/JsonLd";
import { pageMetadata } from "@/lib/seo/pageMetadata";

export const metadata: Metadata = pageMetadata({
  path: "/services/quality-technology-services",
  title: "Quality Engineering & Observability",
  description:
    "Quality engineering, full-stack observability, integrated operations support, AI engineering and intelligent automation for enterprise technology teams.",
  ogDescription: "Quality engineering, observability, AI engineering and intelligent automation for enterprises.",
  image: "/og/quality-technology-services.png",
});

export default function QualityTechnologyServicesPage() {
  return (
    <>
      <BreadcrumbJsonLd items={[{ name: "Home", url: "/" }, { name: "Services", url: "/services" }, { name: "Quality Technology Services", url: "/services/quality-technology-services" }]} />
      <ServiceJsonLd name="Quality Technology Services" description="Quality engineering, observability, AI engineering, and intelligent automation for enterprises." url="/services/quality-technology-services" />
      <ServiceDetailLayout
      tag="// QUALITY TECHNOLOGY SERVICES"
      title="Quality Technology Services"
      subtitle="QE / OBSERVABILITY / AI ENGINEERING / AUTOMATION"
      description="Quality engineering, observability, AI adoption and intelligent automation — helping enterprises build, monitor and operate reliable, secure technology."
      visualization="app-security"
      subServices={[
        {
          title: "Quality Engineering",
          description:
            "Transformation assurance with proprietary frameworks. Continuous testing pipelines that shorten test cycles and broaden coverage, supported by AI-assisted test generation.",
          features: [
            "Transformation Assurance (QRACE, COMPAS, Anabot)",
            "Continuous Assurance — automated regression in CI/CD",
            "Non-Functional Requirement (NFR) Engineering",
            "Release Engineering and deployment validation",
          ],
        },
        {
          title: "Observability Engineering",
          description:
            "Full-stack observability and digital experience monitoring. End-to-end visibility across infrastructure, applications, and user journeys with correlated telemetry data.",
          features: [
            "Full Stack Observability (metrics, logs, traces)",
            "Digital Experience Observability (DEM)",
            "AIOps-driven anomaly detection",
            "Custom dashboard and alert engineering",
          ],
        },
        {
          title: "Integrated Ops Support",
          description:
            "Operations command centre support with customer-experience-led monitoring, helping reduce time to resolve through smarter incident routing and automated escalation.",
          features: [
            "Ops command centre setup and support",
            "CX-Led Command Centre for business-critical apps",
            "Intelligent incident triage and routing",
            "Runbook automation and self-healing",
          ],
        },
        {
          title: "AI Engineering",
          description:
            "End-to-end AI adoption from data foundations to production deployment. Generative AI, enterprise search, contact-centre AI and document processing.",
          features: [
            "AI Foundations — Data Quality and Observability",
            "Gen AI adoption and Enterprise AI Search",
            "Contact Center AI and Document Processing",
            "AI Assurance and Gen AI Model Observability",
          ],
        },
        {
          title: "Intelligent Automation",
          description:
            "Business process and infrastructure automation powered by AI. Cloud migration automation, RPA and workflow orchestration that reduce manual effort.",
          features: [
            "Business Process Automation (RPA + AI)",
            "Infrastructure Automation and Cloud Migration",
            "Workflow orchestration and scheduling",
            "Self-service IT portals and chatbot integration",
          ],
        },
      ]}
    />
    </>
  );
}
