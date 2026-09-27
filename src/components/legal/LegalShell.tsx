import Link from "next/link";

/**
 * Shared server-rendered layout for the legal pages (/privacy, /terms, /cookies).
 * Imported by src/app/{privacy,terms,cookies}/page.tsx.
 */

export const LEGAL_LAST_UPDATED = "26 September 2026";
export const PRIVACY_EMAIL = "info@a1tecno.com";

export type LegalSection = { id: string; title: string; body: React.ReactNode };

const legalLinks = [
  { href: "/privacy", label: "Privacy Statement" },
  { href: "/terms", label: "Terms & Conditions" },
  { href: "/cookies", label: "Cookie Policy" },
];

export default function LegalShell({
  eyebrow,
  title,
  intro,
  sections,
  current,
}: {
  eyebrow: string;
  title: string;
  intro: React.ReactNode;
  sections: LegalSection[];
  current: string;
}) {
  return (
    <article className="relative">
      <div className="absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_at_top,rgba(161,0,255,0.08),transparent_70%)] pointer-events-none" />
      <div className="relative max-w-4xl mx-auto px-6 pt-32 pb-24">
        <span className="text-[#B84DFF] text-xs uppercase tracking-[0.3em] font-mono">
          {eyebrow}
        </span>
        <h1 className="text-4xl md:text-6xl font-bold text-white mt-4 leading-[1.05] tracking-tight">
          {title}
        </h1>
        <p className="text-gray-400 text-sm mt-4">Last updated: {LEGAL_LAST_UPDATED}</p>

        <div
          role="note"
          className="mt-8 border border-[rgba(161,0,255,0.35)] bg-[rgba(161,0,255,0.06)] rounded-lg p-4 text-sm text-gray-200"
        >
          <strong className="text-white">Note:</strong> This policy is a template pending legal
          review. It will be finalised before it is relied on as a binding document.
        </div>

        <div className="mt-10 text-gray-300 text-base md:text-lg leading-relaxed space-y-4">
          {intro}
        </div>

        <nav aria-label="On this page" className="mt-12 border-y border-white/10 py-6">
          <p className="text-gray-400 text-xs uppercase tracking-[0.2em] mb-3">On this page</p>
          <ol className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2 text-sm">
            {sections.map((s, i) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="text-gray-300 hover:text-[#B84DFF] transition-colors">
                  {i + 1}. {s.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="mt-12 space-y-12">
          {sections.map((s, i) => (
            <section key={s.id} id={s.id} className="scroll-mt-28">
              <h2 className="text-2xl md:text-3xl font-bold text-white">
                <span className="text-[#B84DFF] font-mono text-lg mr-3">{String(i + 1).padStart(2, "0")}</span>
                {s.title}
              </h2>
              <div className="mt-4 text-gray-300 leading-relaxed space-y-4 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-2 [&_a]:text-[#c77dff] [&_a]:underline [&_a]:underline-offset-2 hover:[&_a]:text-white [&_strong]:text-white">
                {s.body}
              </div>
            </section>
          ))}
        </div>

        <nav aria-label="Legal documents" className="mt-16 pt-8 border-t border-white/10 flex flex-wrap gap-4 text-sm">
          {legalLinks.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={l.href === current ? "page" : undefined}
              className={
                l.href === current
                  ? "text-white border-b border-[#A100FF]"
                  : "text-gray-400 hover:text-white transition-colors"
              }
            >
              {l.label}
            </Link>
          ))}
          <Link href="/contact" className="text-gray-400 hover:text-white transition-colors ml-auto">
            Contact us &rarr;
          </Link>
        </nav>
      </div>
    </article>
  );
}
