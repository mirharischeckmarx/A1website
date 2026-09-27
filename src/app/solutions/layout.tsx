import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/pageMetadata";

export const metadata: Metadata = pageMetadata({
  path: "/solutions",
  title: "IT Solutions: Managed, Cloud, AI & Security",
  description:
    "Enterprise IT solutions from A1 Technology: managed services, IT consulting, cloud, AI and automation, web and mobile apps, and custom software.",
  ogDescription: "Managed services, cloud migration, AI and automation, and custom software for enterprises.",
  image: "/og/solutions.png",
  imageAlt: "A1 Technology IT solutions",
});

export default function SolutionsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
