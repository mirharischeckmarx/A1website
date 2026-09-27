"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import GlassCard from "@/components/ui/GlassCard";
import dynamic from "next/dynamic";

const ParticleField = dynamic(
  () => import("@/components/three/ParticleField"),
  { ssr: false }
);

const caseStudies = [
  {
    title: "Banking Enterprise — Ransomware Defense Deployment",
    industry: "Financial Services",
    scenario:
      "A major banking enterprise faced escalating ransomware threats across their distributed infrastructure. Legacy signature-based detection was failing against evolving attack variants, and incident response relied on manual workflows.",
    before: {
      label: "Before A1 Technology",
      stats: [
        "Slow detection relying on legacy tools",
        "Manual, uncoordinated incident response",
        "Multiple security tool silos",
        "No unified threat visibility",
      ],
    },
    after: {
      label: "After A1 Technology",
      stats: [
        "Real-time threat detection via SIEM/SOAR",
        "Automated containment playbooks",
        "Consolidated security operations workflow",
        "SLA-backed monitoring & support",
      ],
    },
    roi: "Shorter detection-to-response times, unified visibility and automated incident workflows across the bank's core operations.",
  },
  {
    title: "Government Organization — Zero Trust Architecture",
    industry: "Government & Defense",
    scenario:
      "A government organization needed to migrate from perimeter-based security to a zero-trust architecture across their network to meet evolving compliance mandates and enable secure remote access for their workforce.",
    before: {
      label: "Before A1 Technology",
      stats: [
        "Perimeter-based legacy security model",
        "VPN-only remote access",
        "No identity verification at application layer",
        "Compliance gaps in multiple frameworks",
      ],
    },
    after: {
      label: "After A1 Technology",
      stats: [
        "Zero-trust architecture rolled out in phases",
        "SASE-based secure access for all users",
        "Continuous identity validation",
        "Supported the compliance programme across required frameworks",
      ],
    },
    roi: "Zero-trust migration delivered to the agreed plan, with controls and evidence in place to support the organisation's compliance audits.",
  },
  {
    title: "Healthcare Network — Compliance & Security Overhaul",
    industry: "Healthcare",
    scenario:
      "A large healthcare network with multiple facilities needed a comprehensive security overhaul to address regulatory compliance gaps, fragmented security tooling, and lack of centralized threat visibility across their entire operation.",
    before: {
      label: "Before A1 Technology",
      stats: [
        "Fragmented, disconnected security tools",
        "No centralized visibility or monitoring",
        "Compliance gaps across facilities",
        "Uncoordinated incident response",
      ],
    },
    after: {
      label: "After A1 Technology",
      stats: [
        "Unified security platform across all facilities",
        "Managed detection & response with defined escalation paths",
        "Supported the regulatory compliance programme",
        "Centralized threat intelligence and reporting",
      ],
    },
    roi: "Consistent security controls across facilities, a single view of threats, and ongoing monitoring that supports the network's compliance programme.",
  },
];

export default function CasesPage() {
  return (
    <>
      {/* Hero */}
      <section className="relative min-h-[60vh] flex items-center overflow-hidden cyber-grid">
        <ParticleField density={0.3} />
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 to-black z-[1]" />
        <div className="relative z-10 max-w-7xl mx-auto px-6 py-32">
          <motion.div className="hero-fade">
            <span className="text-[#B84DFF] text-xs uppercase tracking-[0.3em] font-mono">
              {"// CASE STUDIES"}
            </span>
            <h1 className="text-5xl md:text-7xl font-bold text-white mt-4">
              Selected
              <br />
              <span className="neon-text">Engagements</span>
            </h1>
            <p className="text-gray-400 mt-6 max-w-xl text-lg">
              Representative projects showing how A1 Technology helps
              organisations in regulated industries strengthen their security.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Case Studies */}
      <section className="py-32">
        <div className="max-w-7xl mx-auto px-6 space-y-24">
          {caseStudies.map((cs, i) => (
            <motion.div
              key={cs.title}
              // First study is above the fold on phones: render it immediately.
              initial={i === 0 ? false : { opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              {/* Header */}
              <div className="mb-8">
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-[#B84DFF] font-mono text-sm">
                    CASE 0{i + 1}
                  </span>
                  <span className="text-xs px-2 py-1 border border-[rgba(161,0,255,0.2)] text-[#B84DFF] font-mono uppercase tracking-wider">
                    {cs.industry}
                  </span>
                </div>
                <h2 className="text-2xl md:text-3xl font-bold text-white">
                  {cs.title}
                </h2>
                <p className="text-gray-400 text-xs mt-2">
                  Representative engagement; client details anonymised.
                </p>
              </div>

              {/* Scenario */}
              <GlassCard hover={false} className="mb-8">
                <h3 className="text-gray-400 text-xs uppercase tracking-[0.2em] mb-3 font-mono">
                  Scenario
                </h3>
                <p className="text-gray-300 leading-relaxed">
                  {cs.scenario}
                </p>
              </GlassCard>

              {/* Before / After */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div className="glass-panel p-6 border-red-500/20">
                  <h3 className="text-red-400 text-xs uppercase tracking-[0.2em] mb-4 font-mono font-semibold">
                    {cs.before.label}
                  </h3>
                  <div className="space-y-3">
                    {cs.before.stats.map((stat) => (
                      <div
                        key={stat}
                        className="flex items-center gap-2 text-sm text-gray-400"
                      >
                        <span className="text-red-500">✕</span>
                        {stat}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="glass-panel p-6 border-[rgba(161,0,255,0.2)]">
                  <h3 className="text-[#B84DFF] text-xs uppercase tracking-[0.2em] mb-4 font-mono font-semibold">
                    {cs.after.label}
                  </h3>
                  <div className="space-y-3">
                    {cs.after.stats.map((stat) => (
                      <div
                        key={stat}
                        className="flex items-center gap-2 text-sm text-gray-300"
                      >
                        <span className="text-[#B84DFF]">✓</span>
                        {stat}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* ROI */}
              <div className="glass-panel-sm p-4 holo-shimmer">
                <div className="flex items-center gap-3">
                  <span className="text-[#B84DFF] text-xs font-mono font-bold uppercase tracking-wider">
                    Impact:
                  </span>
                  <span className="text-gray-300 text-sm">{cs.roi}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 border-t border-[rgba(161,0,255,0.1)]">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white leading-tight">
            Discuss your environment with our engineers
          </h2>
          <p className="text-gray-300 mt-4 leading-relaxed">
            Every engagement starts with understanding your infrastructure,
            risks and obligations. Tell us where you are today and we will
            suggest practical next steps.
          </p>
          <div className="flex flex-wrap justify-center gap-4 mt-8">
            <Link href="/contact" className="cyber-btn cyber-btn-filled">
              Contact our team
            </Link>
            <Link href="/services" className="cyber-btn">
              Explore services
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
