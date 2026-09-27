import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/pageMetadata";

export const metadata: Metadata = pageMetadata({
  path: "/cases",
  title: "Cybersecurity Case Studies",
  description:
    "How A1 Technology helped banking, government and healthcare organisations improve ransomware defence, adopt zero trust and meet compliance goals.",
  ogDescription: "Ransomware defence, zero-trust migration and healthcare compliance: selected client engagements.",
  image: "/og/cases.png",
  imageAlt: "A1 Technology case studies",
});

export default function CasesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
