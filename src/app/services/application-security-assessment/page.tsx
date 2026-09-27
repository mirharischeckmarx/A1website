import type { Metadata } from "next";
import ServiceDetailLayout from "@/components/sections/ServiceDetailLayout";
import { BreadcrumbJsonLd, ServiceJsonLd } from "@/components/seo/JsonLd";
import { pageMetadata } from "@/lib/seo/pageMetadata";

export const metadata: Metadata = pageMetadata({
  path: "/services/application-security-assessment",
  title: "Application Security Testing & Code Review",
  description:
    "Penetration testing of web, mobile and API applications, secure code review, cloud configuration review and threat modelling, with risk-rated findings.",
  ogDescription:
    "Independent application security testing: pen tests, code review, cloud config review and threat modelling, with retesting.",
  image: "/og/application-security-assessment.png",
});

export default function ApplicationSecurityAssessmentPage() {
  return (
    <>
      <BreadcrumbJsonLd items={[{ name: "Home", url: "/" }, { name: "Services", url: "/services" }, { name: "Application Security Assessment", url: "/services/application-security-assessment" }]} />
      <ServiceJsonLd name="Application Security Assessment" description="Penetration testing of web, mobile and API applications, secure code review, cloud configuration review and threat modelling, with risk-rated findings and retesting." url="/services/application-security-assessment" />
      <ServiceDetailLayout
        tag="// APPLICATION SECURITY ASSESSMENT"
        title="Application Security Assessment"
        subtitle="PEN TESTING / CODE REVIEW / CLOUD CONFIG / THREAT MODELLING"
        description="Independent, point-in-time testing and audit of your applications. We find exploitable weaknesses in web, mobile and API applications, their source code and the cloud they run on — then give you prioritised findings and verify your fixes."
        visualization="app-security"
        subServices={[
          {
            title: "Web, Mobile & API Penetration Testing",
            description:
              "Manual, attacker-style testing of web applications, iOS and Android apps, and REST, GraphQL and SOAP APIs, supported by automated scanning. Aligned with the OWASP Top 10, OWASP API Top 10 and OWASP MASVS.",
            features: [
              "Authentication, session and access-control testing",
              "Injection, XSS, SSRF and business-logic abuse",
              "Mobile binary analysis, local storage and runtime tampering",
              "API authorisation (BOLA/BFLA) and rate-limit testing",
            ],
          },
          {
            title: "Secure Code Review",
            description:
              "Line-by-line review of high-risk code paths by security engineers, using static analysis to guide rather than replace manual review. Findings are traced to the exact file and line with a suggested fix.",
            features: [
              "Manual review of authentication, crypto and data-handling code",
              "Hardcoded secret and credential detection",
              "Validation of tool findings to remove false positives",
              "Language-specific remediation guidance",
            ],
          },
          {
            title: "Cloud Configuration Review",
            description:
              "Review of the AWS, Azure or GCP accounts hosting your applications — identity and access, network exposure, storage permissions, logging and encryption — against CIS Benchmarks and your compliance needs.",
            features: [
              "IAM policy and privilege analysis",
              "Public exposure of storage, databases and services",
              "Logging, monitoring and key-management gaps",
              "Mapping to CIS, ISO 27001, SOC 2 and PCI DSS controls",
            ],
          },
          {
            title: "Threat Modelling",
            description:
              "Structured workshops with your architects and developers to map data flows, trust boundaries and likely attack paths — ideally before a major release — so testing and controls focus where the risk actually is.",
            features: [
              "Data-flow diagrams and trust-boundary mapping",
              "STRIDE-based threat identification",
              "Abuse cases for critical business workflows",
              "Prioritised list of design-level mitigations",
            ],
          },
          {
            title: "Reporting, Risk Ratings & Retest",
            description:
              "Every engagement ends with a report written for both engineers and management, and a retest once you have remediated, so you can show the issues are closed.",
            features: [
              "Executive summary and detailed technical findings",
              "CVSS-based risk ratings with business context",
              "Reproduction steps and remediation guidance",
              "Retest and closure letter for auditors and customers",
            ],
          },
        ]}
        related={{
          href: "/services/application-security-solutions",
          title: "Need ongoing protection rather than a one-off test?",
          description:
            "Our Application Security Solutions service implements SAST, DAST and SCA tooling, WAF/RASP and DevSecOps pipelines so issues are caught continuously.",
        }}
      />
    </>
  );
}
