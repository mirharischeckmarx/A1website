import type { Metadata } from "next";
import ServiceDetailLayout from "@/components/sections/ServiceDetailLayout";
import { BreadcrumbJsonLd, ServiceJsonLd } from "@/components/seo/JsonLd";
import { pageMetadata } from "@/lib/seo/pageMetadata";

export const metadata: Metadata = pageMetadata({
  path: "/services/information-security-solutions",
  title: "SIEM, SOAR & Threat Hunting Solutions",
  description:
    "Information security solutions: SIEM and SOAR deployment, user behaviour analytics, cyber risk scoring, encryption and threat hunting services.",
  ogDescription: "SIEM, SOAR, user behaviour analytics, encryption and threat hunting for enterprise security teams.",
  image: "/og/information-security-solutions.png",
});

export default function InformationSecuritySolutionsPage() {
  return (
    <>
      <BreadcrumbJsonLd items={[{ name: "Home", url: "/" }, { name: "Services", url: "/services" }, { name: "Information Security Solutions", url: "/services/information-security-solutions" }]} />
      <ServiceJsonLd name="Information Security Solutions" description="SIEM and SOAR deployment, user behaviour analytics, cyber risk scoring, encryption and threat hunting services." url="/services/information-security-solutions" />
      <ServiceDetailLayout
      tag="// INFORMATION SECURITY SOLUTIONS"
      title="Information Security Solutions"
      subtitle="SIEM / SOAR / UBA / ENCRYPTION / AI HUNTING"
      description="We protect your data with modern encryption methods and data classification techniques, and strengthen your compliance with automated risk management processes."
      visualization="info-security"
      subServices={[
        {
          title: "Security Information & Event Management (SIEM)",
          description:
            "Next-generation SIEM deployment with real-time log correlation, ML-powered anomaly detection, and automated alert triage, sized to your log volumes and retention needs.",
          features: [
            "Real-time log ingestion and correlation",
            "ML-powered anomaly detection and baselining",
            "Custom detection rules and use case library",
            "Automated alert triage and false-positive reduction",
          ],
        },
        {
          title: "Security Automation Solution (SOAR)",
          description:
            "Orchestration and automation platform that connects your security stack, automates repetitive workflows, and shortens incident response times.",
          features: [
            "Pre-built playbooks for common incident types",
            "Multi-vendor tool integration and orchestration",
            "Automated enrichment and threat intelligence lookup",
            "Case management and collaboration workflows",
          ],
        },
        {
          title: "Security Configuration & Compliance",
          description:
            "Continuous security configuration monitoring and compliance assessment against industry frameworks including CIS, NIST, ISO 27001, PCI-DSS, and HIPAA.",
        },
        {
          title: "User Behavior Analytics (UBA)",
          description:
            "ML-driven user and entity behavior analytics that establish baselines, detect anomalous activity, and flag possible insider threats and compromised accounts.",
        },
        {
          title: "Enterprise Security Operations & Orchestration",
          description:
            "Security operations platforms for your own team that consolidate alerts, automate workflows and provide executive dashboards across your security tools.",
        },
        {
          title: "Cyber Risk Scoring",
          description:
            "Quantitative cyber risk assessment framework that translates technical vulnerabilities into business risk metrics for executive decision-making and board reporting.",
        },
        {
          title: "Encryption (Data and Device)",
          description:
            "Enterprise encryption solutions for data at rest, in transit, and in use — including full disk encryption, database encryption, and tokenization with centralized key management.",
        },
        {
          title: "AI-Powered Threat Hunting",
          description:
            "Proactive, analyst-led threat hunting supported by machine-learning analytics across network telemetry, endpoint behaviour and threat intelligence to uncover threats your alerts missed.",
          features: [
            "Hypothesis-driven and ML-assisted hunting",
            "Dark web and threat intelligence integration",
            "Adversary TTP mapping to MITRE ATT&CK",
            "One-off or recurring hunting engagements",
          ],
        },
      ]}
    />
    </>
  );
}
