import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/pageMetadata";

export const metadata: Metadata = pageMetadata({
  path: "/technology",
  title: "Technology Partners: AWS, Azure, GCP & More",
  description:
    "A1 Technology works with 40+ technology partners, including AWS, Microsoft Azure, Google Cloud, CrowdStrike, Fortinet and Check Point.",
  ogDescription: "40+ technology partnerships across cloud, endpoint, network and data security.",
  image: "/og/technology.png",
  imageAlt: "A1 Technology partner stack",
});

export default function TechnologyLayout({ children }: { children: React.ReactNode }) {
  return children;
}
