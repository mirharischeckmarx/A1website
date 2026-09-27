import type { Metadata } from "next";
import ServiceDetailLayout from "@/components/sections/ServiceDetailLayout";
import { BreadcrumbJsonLd, ServiceJsonLd } from "@/components/seo/JsonLd";
import { pageMetadata } from "@/lib/seo/pageMetadata";

export const metadata: Metadata = pageMetadata({
  path: "/services/network-security-solutions",
  title: "Network Security Solutions: Deploy & Manage",
  description:
    "Deployment and management of network defences: anti-ransomware, DNS/DHCP security, vulnerability management, endpoint protection and malware analysis.",
  ogDescription: "Layered network defences: anti-ransomware, endpoint protection, vulnerability management and DNS security.",
  image: "/og/network-security-solutions.png",
});

export default function NetworkSecuritySolutionsPage() {
  return (
    <>
      <BreadcrumbJsonLd items={[{ name: "Home", url: "/" }, { name: "Services", url: "/services" }, { name: "Network Security Solutions", url: "/services/network-security-solutions" }]} />
      <ServiceJsonLd name="Network Security Solutions" description="Deployment and management of network defences: anti-ransomware, endpoint protection, vulnerability management, DNS security and malware analysis." url="/services/network-security-solutions" />
      <ServiceDetailLayout
      tag="// NETWORK SECURITY SOLUTIONS"
      title="Network Security Solutions"
      subtitle="MANAGEMENT / ANTI-RANSOMWARE / DNS / ENDPOINT / MALWARE"
      description="We design, deploy and manage layered network defences — from ransomware protection and endpoint security to vulnerability management — so attacks are detected earlier and gaps are closed quickly."
      visualization="network-security"
      subServices={[
        {
          title: "Network Security Management",
          description:
            "Centralised management of firewalls and network security policy, with visibility across network segments, automated policy enforcement and configuration checks against your compliance baselines.",
          features: [
            "Centralized firewall and policy management",
            "Network traffic analysis and visualization",
            "Automated security policy enforcement",
            "Compliance-driven configuration baselines",
          ],
        },
        {
          title: "Anti-Ransomware Solutions",
          description:
            "Multi-layered ransomware defense combining behavioral detection, immutable backups, network micro-segmentation, and early-warning alerting to help stop ransomware before files are encrypted.",
          features: [
            "Behavioral ransomware detection (pre-encryption)",
            "Immutable backup and rapid recovery",
            "Network micro-segmentation to limit lateral movement",
            "Early-warning alerts and automated host quarantine",
          ],
        },
        {
          title: "DNS and DHCP Security & Address Management",
          description:
            "Secure DNS infrastructure with threat intelligence integration, DNS tunneling detection, DHCP snooping, and automated IP address management for enterprise networks.",
        },
        {
          title: "Vulnerability Management",
          description:
            "Scheduled and continuous vulnerability scanning, risk-based prioritisation and automated patch workflows across your network assets, with compliance reporting.",
          features: [
            "Continuous asset discovery and scanning",
            "Risk-based vulnerability prioritization (CVSS + context)",
            "Automated patch deployment workflows",
            "Regulatory compliance reporting",
          ],
        },
        {
          title: "Endpoint Security Management",
          description:
            "Enterprise endpoint protection with EDR, application whitelisting, device control, and mobile threat defense across desktops, servers, and mobile devices.",
        },
        {
          title: "Malware Analysis and Detection",
          description:
            "Advanced malware analysis using sandboxing, static/dynamic analysis, and threat intelligence correlation to detect known and previously unseen malware variants.",
        },
      ]}
      related={{
        href: "/services/network-security-assessment",
        title: "Want your current network tested first?",
        description:
          "Our Network Security Assessment service covers VAPT, wireless and architecture review, firewall configuration audits and server hardening checks.",
      }}
    />
    </>
  );
}
