import Link from "next/link";
import { FAQJsonLd } from "@/components/seo/JsonLd";

/**
 * Visible FAQ for /services plus its FAQPage JSON-LD. The structured data is
 * generated from the same array that renders on the page, so the two can't
 * drift apart (Google requires FAQ markup to match visible content).
 * Render ONLY on /services — not in services/layout.tsx.
 */
const faqs = [
  {
    question: "What cybersecurity services does A1 Technology offer?",
    answer:
      "We provide network, cloud, application and data security solutions; security assessments and penetration testing for networks, applications, SAP and IoT; SIEM and SOAR deployment; managed detection and response; SLA-backed support; and cybersecurity staff augmentation.",
  },
  {
    question: "Do you provide ongoing security monitoring and support?",
    answer:
      "Yes. Our managed services include managed detection and response delivered on SIEM and SOAR platforms, and SLA-backed support tiers with response times agreed in your contract. If you run your own security operations centre, we can also help you design it and place analysts in it.",
  },
  {
    question: "What is the difference between a security assessment and a security solution?",
    answer:
      "An assessment is independent testing and audit at a point in time, such as a penetration test or code review, ending in a risk-rated report and a retest of your fixes. A solution is the selection, deployment and ongoing management of security tooling and processes that protect you continuously.",
  },
  {
    question: "What industries does A1 Technology serve?",
    answer:
      "We work with organisations in financial services, government, healthcare, technology and telecommunications, and help them meet requirements such as PCI DSS, HIPAA, SOC 2 and ISO 27001.",
  },
  {
    question: "Where are A1 Technology's offices?",
    answer:
      "Our headquarters are in Noida, India, with offices in Dubai (UAE), Centurion (South Africa), Nairobi (Kenya) and Boston (USA).",
  },
  {
    question: "How do I get started?",
    answer:
      "Use our contact form or email info@a1tecno.com with a short description of what you need. Our offices are open Monday to Friday, 09:00 to 17:30 local time, and we reply within one business day.",
  },
];

export default function ServicesFaq() {
  return (
    <section aria-labelledby="services-faq-heading" className="py-24">
      <FAQJsonLd faqs={faqs} />
      <div className="max-w-4xl mx-auto px-6">
        <span className="text-[#B84DFF] text-xs uppercase tracking-[0.3em] font-mono">
          {"// FAQ"}
        </span>
        <h2 id="services-faq-heading" className="text-3xl md:text-4xl font-bold text-white mt-4 mb-10">
          Frequently Asked Questions
        </h2>
        <div className="space-y-3">
          {faqs.map((faq) => (
            <details
              key={faq.question}
              className="glass-panel group p-0 open:border-[rgba(161,0,255,0.4)] transition-colors"
            >
              <summary className="flex items-center justify-between gap-4 cursor-pointer list-none p-5 md:p-6 text-white font-semibold [&::-webkit-details-marker]:hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#A100FF]">
                {faq.question}
                <span
                  aria-hidden="true"
                  className="shrink-0 text-[#B84DFF] font-mono text-lg transition-transform group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="px-5 md:px-6 pb-5 md:pb-6 -mt-1 text-gray-400 text-sm md:text-base leading-relaxed">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
        <p className="text-gray-400 text-sm mt-8">
          Have another question?{" "}
          <Link href="/contact" className="text-[#c77dff] underline underline-offset-2 hover:text-white">
            Contact our team
          </Link>
          .
        </p>
      </div>
    </section>
  );
}
