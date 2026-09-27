import type { Metadata } from "next";

/**
 * Per-page metadata builder.
 *
 * Next.js merges metadata SHALLOWLY: a page that sets `openGraph` replaces the
 * parent's whole `openGraph` object (images included). Build every page's
 * openGraph/twitter through this helper so each route always ships an image.
 *
 * `title` is the bare page title; the root layout's template appends
 * " | A1 Technology" (16 chars), so keep `title` ≤ 44 chars.
 */
export const SITE_URL = "https://a1tecno.com";
export const SITE_NAME = "A1 Technology";

export function pageMetadata({
  path,
  title,
  description,
  image,
  imageAlt,
  ogDescription,
}: {
  /** Route path, e.g. "/services/managed-services". */
  path: string;
  title: string;
  /** ≤155 chars. */
  description: string;
  /** Public path of a 1200×630 PNG, e.g. "/og/services.png". */
  image: string;
  imageAlt?: string;
  ogDescription?: string;
}): Metadata {
  const url = `${SITE_URL}${path === "/" ? "" : path}`;
  const fullTitle = `${title} | ${SITE_NAME}`;
  const alt = imageAlt ?? fullTitle;
  const social = ogDescription ?? description;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      locale: "en_US",
      siteName: SITE_NAME,
      url,
      title: fullTitle,
      description: social,
      images: [{ url: image, width: 1200, height: 630, alt }],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: social,
      images: [image],
    },
  };
}
