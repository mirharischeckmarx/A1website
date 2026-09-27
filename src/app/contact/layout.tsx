import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/pageMetadata";
import { LocalBusinessJsonLd } from "@/components/seo/JsonLd";

export const metadata: Metadata = pageMetadata({
  path: "/contact",
  title: "Contact Us: Offices in 5 Countries",
  description:
    "Talk to A1 Technology about security assessments, managed security or IT projects. Offices in Noida, Dubai, Centurion, Nairobi and Boston.",
  ogDescription: "Reach our team in India, the UAE, South Africa, Kenya or the USA. We reply within one business day.",
  image: "/og/contact.png",
  imageAlt: "Contact A1 Technology",
});

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <LocalBusinessJsonLd />
      {children}
    </>
  );
}
