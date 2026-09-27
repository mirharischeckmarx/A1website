import Link from "next/link";
import GlassCard from "@/components/ui/GlassCard";
import ServiceViz from "@/components/sections/ServiceViz";

// Keys handled by ServiceViz; anything else falls back to the particle field.
const VIZ_KEYS = new Set(["data-security", "network-security", "cloud-security", "app-security", "info-security"]);

interface SubService {
  title: string;
  description: string;
  features?: string[];
}

interface ServiceDetailProps {
  tag: string;
  title: string;
  subtitle: string;
  description: string;
  subServices: SubService[];
  visualization?: string;
  /** Optional cross-link to a closely related service page. */
  related?: { href: string; title: string; description: string };
}

export default function ServiceDetailLayout({
  tag,
  title,
  subtitle,
  description,
  subServices,
  visualization,
  related,
}: ServiceDetailProps) {
  const hasViz = !!visualization && VIZ_KEYS.has(visualization);

  return (
    <>
      {/* Hero with domain-specific 3D viz (the only WebGL canvas on the page) */}
      <section className="relative min-h-[60vh] flex items-center overflow-hidden cyber-grid">
        <ServiceViz visualization={visualization} />
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/30 to-black z-[1]" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-transparent z-[1]" />
        <div className="relative z-10 max-w-7xl mx-auto px-6 py-32">
          <div className="hero-fade">
            {/* Breadcrumb */}
            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-gray-400 font-mono mb-6">
              <Link href="/services" className="hover:text-[#B84DFF] transition-colors">
                Services
              </Link>
              <span aria-hidden="true">/</span>
              <span className="text-gray-300" aria-current="page">{title}</span>
            </nav>

            <span className="text-[#B84DFF] text-xs uppercase tracking-[0.3em] font-mono">
              {tag}
            </span>
            <h1 className="text-4xl md:text-6xl font-bold text-white mt-4 leading-tight">
              {title}
            </h1>
            <p className="text-[#B84DFF] text-lg font-mono mt-2 opacity-70">
              {subtitle}
            </p>
            <p className="text-gray-400 mt-6 max-w-2xl text-lg leading-relaxed">
              {description}
            </p>
            <div className="flex flex-wrap gap-4 mt-8">
              <Link href="/contact" className="cyber-btn cyber-btn-filled">
                Get in Touch
              </Link>
              <Link href="/services" className="cyber-btn">
                All Services
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* At-a-glance panel (static — the 3D viz renders once, in the hero) */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="glass-panel relative overflow-hidden p-6 md:p-8">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-6">
              <div>
                <span className="text-xs text-[#B84DFF] font-mono uppercase tracking-[0.2em]">
                  {"// "}{tag}
                </span>
                <h2 className="text-white text-lg font-semibold mt-2">
                  {title} at a glance
                </h2>
                {hasViz && (
                  <p className="text-gray-400 text-xs mt-1 max-w-md">
                    The visualisation above is an illustrative 3D representation of{" "}
                    {title.toLowerCase()} architecture and threat vectors.
                  </p>
                )}
              </div>
              <span className="text-xs text-gray-400 font-mono uppercase tracking-[0.2em] tabular">
                {String(subServices.length).padStart(2, "0")} capability areas
              </span>
            </div>
            <ul className="flex flex-wrap gap-2">
              {subServices.map((sub) => (
                <li
                  key={sub.title}
                  className="px-3 py-1.5 text-xs text-gray-300 border border-[rgba(161,0,255,0.2)] bg-[rgba(161,0,255,0.04)] rounded-full"
                >
                  {sub.title}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Sub-services */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {subServices.map((sub, i) => (
              <GlassCard key={sub.title} delay={i * 0.08} hover={true}>
                <div className="flex items-start gap-4">
                  <div className="shrink-0 w-10 h-10 flex items-center justify-center border border-[rgba(161,0,255,0.2)] bg-[rgba(161,0,255,0.03)] text-[#B84DFF] font-mono text-sm font-bold">
                    {String(i + 1).padStart(2, "0")}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white mb-2">
                      {sub.title}
                    </h3>
                    <p className="text-gray-400 text-sm leading-relaxed mb-4">
                      {sub.description}
                    </p>
                    {sub.features && sub.features.length > 0 && (
                      <div className="space-y-2">
                        {sub.features.map((feat) => (
                          <div key={feat} className="flex items-start gap-2 text-xs text-gray-400">
                            <span className="text-[#B84DFF] mt-0.5">▹</span>
                            {feat}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>
        </div>
      </section>

      {/* Related service cross-link */}
      {related && (
        <section className="pb-8">
          <div className="max-w-7xl mx-auto px-6">
            <Link
              href={related.href}
              className="glass-panel p-6 md:p-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4 hover:border-[rgba(161,0,255,0.4)] transition-colors group"
            >
              <div>
                <span className="text-xs text-[#B84DFF] font-mono uppercase tracking-[0.2em]">
                  {"// Related service"}
                </span>
                <h2 className="text-white text-lg font-semibold mt-2 group-hover:text-[#B84DFF] transition-colors">
                  {related.title}
                </h2>
                <p className="text-gray-400 text-sm mt-1 max-w-2xl">{related.description}</p>
              </div>
              <span className="text-[#B84DFF] text-sm font-semibold uppercase tracking-wider shrink-0">
                View service &rarr;
              </span>
            </Link>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="py-16">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <div className="glass-panel p-10 holo-shimmer">
            <h3 className="text-2xl font-bold text-white mb-3">
              Ready to Secure Your Infrastructure?
            </h3>
            <p className="text-gray-400 text-sm mb-6">
              Our security architects will design a custom solution tailored
              to your threat landscape.
            </p>
            <Link href="/contact" className="cyber-btn cyber-btn-filled">
              Contact Now
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
