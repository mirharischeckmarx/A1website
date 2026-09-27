import Link from "next/link";
import Image from "next/image";
import { offices, PRIMARY_EMAIL, PRIMARY_PHONE, telHref } from "@/data/offices";
import { LINKEDIN_URL } from "@/data/site";

const col1 = [
  { label: "About Us", href: "/about" },
  { label: "What We Do", href: "/services" },
  { label: "Solutions", href: "/solutions" },
  { label: "Partners", href: "/technology" },
  { label: "Case Studies", href: "/cases" },
  { label: "Contact Us", href: "/contact" },
];

const col2 = [
  { label: "Privacy Statement", href: "/privacy" },
  { label: "Terms & Conditions", href: "/terms" },
  { label: "Cookie Policy", href: "/cookies" },
];

export default function Footer() {
  return (
    <footer role="contentinfo" className="bg-black border-t border-white/5">
      <div className="max-w-[1920px] mx-auto px-6 md:px-12 lg:px-16 py-10">
        {/* Top row — tagline + links + offices all in one row */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 items-start">
          {/* Tagline */}
          <div>
            <p className="text-2xl md:text-3xl font-semibold text-white uppercase tracking-tight leading-none">
              Let there be
              <br />
              <span className="text-[#B84DFF]">change</span>
            </p>
          </div>

          {/* Nav links */}
          <div>
            <ul className="space-y-1.5">
              {col1.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="text-[#A2A2A0] text-xs hover:text-white transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal links */}
          <div>
            <ul className="space-y-1.5">
              {col2.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="text-[#A2A2A0] text-xs hover:text-white transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Offices + contact */}
          <div>
            <ul className="space-y-1 text-[#8a8a88] text-xs">
              {offices.map((office) => {
                // Show confirmed numbers only; the UAE entry uses the main line.
                const phone = office.placeholderPhones
                  ? null
                  : office.mobile === PRIMARY_PHONE
                    ? PRIMARY_PHONE
                    : office.phone;
                return (
                  <li key={office.city}>
                    {office.region} — {office.short}
                    {phone && (
                      <>
                        {" "}&bull;{" "}
                        <a href={telHref(phone)} className="hover:text-[#B84DFF] transition-colors">
                          {phone}
                        </a>
                      </>
                    )}
                  </li>
                );
              })}
            </ul>
            <div className="mt-3 flex flex-wrap gap-3 text-xs">
              <a href={`mailto:${PRIMARY_EMAIL}`} className="text-[#8a8a88] hover:text-[#B84DFF] transition-colors">{PRIMARY_EMAIL}</a>
              <span className="text-[#4a4a4a]" aria-hidden="true">|</span>
              <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className="text-[#8a8a88] hover:text-[#B84DFF] transition-colors">LinkedIn</a>
            </div>
          </div>
        </div>

        {/* Copyright — tight */}
        <div className="mt-8 pt-4 border-t border-white/5 flex flex-col sm:flex-row justify-between items-center gap-2">
          <div className="flex items-center gap-2">
            <Image src="/images/brand/a1-orbit.svg" alt="A1 Technology" width={24} height={24} />
            <span className="text-white text-xs font-medium">A1 Technology</span>
          </div>
          <p className="text-[#8a8a88] text-xs">
            &copy; {new Date().getFullYear()} A1 Technology. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
