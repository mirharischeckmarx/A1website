import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import BackToTop from "@/components/ui/BackToTop";
import SmartCTA from "@/components/ui/SmartCTA";
import CommandPalette from "@/components/fx/CommandPalette";
import ThreatTicker from "@/components/fx/ThreatTicker";
import HackerMode from "@/components/fx/HackerMode";
import MotionProvider from "@/components/MotionProvider";
import { safeJson, postalAddress } from "@/components/seo/JsonLd";
import { SITE_URL, SITE_NAME, ORG_ID, FOUNDING_YEAR, LINKEDIN_URL } from "@/data/site";
import {
  offices,
  PRIMARY_EMAIL,
  PRIMARY_PHONE,
  OFFICE_DAYS,
  OFFICE_HOURS_OPENS,
  OFFICE_HOURS_CLOSES,
  schemaPhone,
} from "@/data/offices";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const DESCRIPTION =
  "Enterprise cybersecurity, cloud and network security, assessments and managed detection & response from A1 Technology, with offices in 5 countries.";
const SOCIAL_DESCRIPTION =
  "Enterprise cybersecurity, cloud security and managed detection & response, delivered from offices in 5 countries.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "A1 Technology | Enterprise Cybersecurity & IT Solutions",
    template: "%s | A1 Technology",
  },
  description: DESCRIPTION,
  keywords: [
    "cybersecurity",
    "IT solutions",
    "cloud security",
    "network security",
    "data protection",
    "SIEM",
    "managed detection and response",
    "managed security services",
    "penetration testing",
    "digital transformation",
    "A1 Technology",
    "enterprise security",
    "zero trust",
    "threat intelligence",
  ],
  authors: [{ name: "A1 Technology", url: SITE_URL }],
  creator: "A1 Technology",
  publisher: "A1 Technology",
  formatDetection: { telephone: true, email: true, address: true },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: "A1 Technology",
    title: "A1 Technology | Enterprise Cybersecurity & IT Solutions",
    description: SOCIAL_DESCRIPTION,
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "A1 Technology - Your Shield Against Cyber Threats",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "A1 Technology | Enterprise Cybersecurity & IT Solutions",
    description: SOCIAL_DESCRIPTION,
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  alternates: { canonical: SITE_URL },
  category: "technology",
};

function OrganizationJsonLd() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORG_ID,
    name: SITE_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/logo.png`,
    description:
      "Enterprise cybersecurity, IT solutions, cloud security and digital transformation services.",
    email: PRIMARY_EMAIL,
    telephone: schemaPhone(PRIMARY_PHONE),
    foundingDate: String(FOUNDING_YEAR),
    sameAs: [LINKEDIN_URL],
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: schemaPhone(PRIMARY_PHONE),
        email: PRIMARY_EMAIL,
        contactType: "sales",
        areaServed: offices.map((o) => o.countryCode),
        availableLanguage: "English",
        hoursAvailable: {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: [...OFFICE_DAYS],
          opens: OFFICE_HOURS_OPENS,
          closes: OFFICE_HOURS_CLOSES,
        },
      },
    ],
    address: offices.map(postalAddress),
    areaServed: offices.map((o) => ({ "@type": "Country", name: o.countryName })),
    knowsAbout: [
      "Cybersecurity",
      "Cloud Security",
      "Network Security",
      "Penetration Testing",
      "SIEM",
      "Managed Detection and Response",
      "Zero Trust Architecture",
      "Data Loss Prevention",
      "Managed Security Services",
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: safeJson(schema) }}
    />
  );
}

function WebSiteJsonLd() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    publisher: { "@id": ORG_ID },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: safeJson(schema) }}
    />
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <OrganizationJsonLd />
        <WebSiteJsonLd />
      </head>
      <body className="min-h-full flex flex-col bg-black text-gray-200 pb-[30px]">
        <MotionProvider>
        <a href="#main-content" className="skip-link">Skip to content</a>
        <Navbar />
        <main id="main-content" className="flex-1 relative z-10">{children}</main>
        <Footer />
        <BackToTop />
        <SmartCTA />
        <ThreatTicker />
        <CommandPalette />
        <HackerMode />
        </MotionProvider>
      </body>
    </html>
  );
}
