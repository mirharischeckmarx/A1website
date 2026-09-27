import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/pageMetadata";

export const metadata: Metadata = pageMetadata({
  path: "/about",
  title: "About Us: Cybersecurity Across 5 Countries",
  description:
    "A1 Technology is a cybersecurity and IT services firm with offices in India, the UAE, South Africa, Kenya and the USA, and 40+ technology partners.",
  ogDescription: "Cybersecurity and IT services across 5 countries, with 40+ technology partners and 60+ projects delivered.",
  image: "/og/about.png",
  imageAlt: "About A1 Technology",
});

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return children;
}
