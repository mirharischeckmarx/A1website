import type { Metadata } from "next";
import ServiceDetailLayout from "@/components/sections/ServiceDetailLayout";
import { BreadcrumbJsonLd, ServiceJsonLd } from "@/components/seo/JsonLd";
import { pageMetadata } from "@/lib/seo/pageMetadata";

export const metadata: Metadata = pageMetadata({
  path: "/services/application-security-solutions",
  title: "AppSec Tooling: SAST, DAST, WAF & DevSecOps",
  description:
    "Rollout of SAST, DAST, SCA and ASPM tooling, WAF and RASP protection, secure SDLC and DevSecOps pipelines, and managed application security programmes.",
  ogDescription:
    "Application security tooling and implementation: SAST/DAST/SCA, WAF/RASP, DevSecOps pipelines and managed AppSec.",
  image: "/og/application-security-solutions.png",
});

export default function ApplicationSecuritySolutionsPage() {
  return (
    <>
      <BreadcrumbJsonLd items={[{ name: "Home", url: "/" }, { name: "Services", url: "/services" }, { name: "Application Security Solutions", url: "/services/application-security-solutions" }]} />
      <ServiceJsonLd name="Application Security Solutions" description="Implementation of SAST, DAST, SCA and ASPM tooling, WAF and RASP protection, secure SDLC and DevSecOps pipelines, and managed application security programmes." url="/services/application-security-solutions" />
      <ServiceDetailLayout
        tag="// APPLICATION SECURITY SOLUTIONS"
        title="Application Security Solutions"
        subtitle="SAST / DAST / SCA / ASPM / WAF / RASP / DEVSECOPS"
        description="Tooling and implementation that builds security into how you develop and run software. We select, deploy and tune application security platforms, wire them into your pipelines and help your teams run them day to day."
        visualization="app-security"
        subServices={[
          {
            title: "SAST, DAST, SCA & ASPM Rollout",
            description:
              "Selection, deployment and tuning of static and dynamic testing, software composition analysis and application security posture management — configured for your languages and frameworks, with noise kept low enough that developers act on the results.",
            features: [
              "Tool selection and proof-of-value against your codebase",
              "Rule tuning and false-positive baselining",
              "Open-source dependency and licence risk (SCA, SBOM)",
              "ASPM dashboards that de-duplicate findings across tools",
            ],
          },
          {
            title: "WAF & RASP Protection",
            description:
              "Deployment and policy tuning of web application firewalls, API protection and runtime application self-protection, so live applications are shielded while code fixes are scheduled.",
            features: [
              "WAF and API gateway policy design and tuning",
              "Bot and abuse protection for login and checkout flows",
              "RASP agents for high-risk applications",
              "Virtual patching for known vulnerabilities",
            ],
          },
          {
            title: "Secure SDLC & DevSecOps Pipelines",
            description:
              "Security checks built into CI/CD — secrets scanning, SAST, SCA, container and infrastructure-as-code scanning — with agreed quality gates, plus secure-coding standards and developer training.",
            features: [
              "Pipeline integration for GitHub, GitLab, Azure DevOps and Jenkins",
              "Secrets, container image and IaC scanning",
              "Risk-based build gates agreed with engineering",
              "Secure-coding guidelines and developer training",
            ],
          },
          {
            title: "Managed AppSec Programme",
            description:
              "Ongoing operation of your application security tooling by our engineers: triaging findings, tracking remediation with your teams and reporting progress against agreed targets.",
            features: [
              "Finding triage and assignment to owning teams",
              "Remediation tracking and SLA reporting",
              "Periodic tool and policy tuning",
              "Security champion support for development teams",
            ],
          },
        ]}
        related={{
          href: "/services/application-security-assessment",
          title: "Need an independent test or audit first?",
          description:
            "Our Application Security Assessment service covers penetration testing of web, mobile and API apps, secure code review and threat modelling, with retesting.",
        }}
      />
    </>
  );
}
