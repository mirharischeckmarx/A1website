import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/pageMetadata";
import Link from "next/link";
import LegalShell, { PRIVACY_EMAIL, type LegalSection } from "@/components/legal/LegalShell";

export const metadata: Metadata = pageMetadata({
  path: "/terms",
  title: "Terms & Conditions",
  description:
    "Terms governing use of the A1 Technology website, including acceptable use, intellectual property, disclaimers and governing law.",
  ogDescription: "Terms governing use of the A1 Technology website.",
  image: "/og/terms.png",
});

const sections: LegalSection[] = [
  {
    id: "acceptance",
    title: "Acceptance of these terms",
    body: (
      <p>
        By accessing or using this website you agree to these Terms &amp; Conditions. If you do
        not agree, please do not use the site. These terms cover use of the website only; any
        cybersecurity or IT services we provide are governed by a separate written agreement,
        which prevails over these terms in case of conflict.
      </p>
    ),
  },
  {
    id: "use",
    title: "Acceptable use",
    body: (
      <>
        <p>You agree not to:</p>
        <ul>
          <li>use the site in any way that breaks applicable law or regulation;</li>
          <li>
            scan, probe, test the vulnerability of, or attempt to gain unauthorised access to the
            site or its infrastructure without our prior written permission;
          </li>
          <li>submit spam, malware or misleading information through our forms;</li>
          <li>interfere with the site&rsquo;s operation, including by excessive automated requests.</li>
        </ul>
        <p>
          We may block traffic that appears malicious. If you believe you have found a security
          vulnerability, please report it responsibly via our{" "}
          <Link href="/contact">contact page</Link>.
        </p>
      </>
    ),
  },
  {
    id: "information",
    title: "Information on this site",
    body: (
      <p>
        Content on this website is provided for general information about A1 Technology and its
        services. It is not professional security advice for your specific circumstances, and
        you should not rely on it as such. We aim to keep information accurate and up to date but
        make no warranty that it is complete or current.
      </p>
    ),
  },
  {
    id: "ip",
    title: "Intellectual property",
    body: (
      <p>
        Unless stated otherwise, the content, design, text, graphics and logos on this site are
        owned by or licensed to A1 Technology. Third-party names and logos (for example of
        technology partners) belong to their respective owners and are used for identification
        only. You may view and print pages for personal or internal business reference, but may
        not reproduce or redistribute content without our written consent.
      </p>
    ),
  },
  {
    id: "links",
    title: "Third-party links",
    body: (
      <p>
        The site may link to external websites that we do not control. We are not responsible
        for their content or privacy practices.
      </p>
    ),
  },
  {
    id: "liability",
    title: "Disclaimer and limitation of liability",
    body: (
      <p>
        The website is provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo;. To the
        fullest extent permitted by law, A1 Technology excludes all warranties and will not be
        liable for any indirect, incidental or consequential loss arising from use of, or
        inability to use, the website. Nothing in these terms limits liability that cannot be
        limited by law.
      </p>
    ),
  },
  {
    id: "privacy",
    title: "Privacy",
    body: (
      <p>
        Our use of personal data submitted through this site is described in our{" "}
        <Link href="/privacy">Privacy Statement</Link> and{" "}
        <Link href="/cookies">Cookie Policy</Link>.
      </p>
    ),
  },
  {
    id: "law",
    title: "Governing law",
    body: (
      <p>
        These terms are governed by the laws of India, and the courts at Noida, Uttar Pradesh,
        India have jurisdiction, without prejudice to any mandatory consumer protections in your
        country of residence.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes and contact",
    body: (
      <p>
        We may update these terms from time to time; the &ldquo;Last updated&rdquo; date above
        shows when they last changed. Questions can be sent to{" "}
        <a href={`mailto:${PRIVACY_EMAIL}`}>{PRIVACY_EMAIL}</a> or{" "}
        <a href="mailto:info@a1tecno.com">info@a1tecno.com</a>.
      </p>
    ),
  },
];

export default function TermsPage() {
  return (
    <LegalShell
      eyebrow="Legal"
      title="Terms & Conditions"
      current="/terms"
      intro={
        <p>
          These terms set out the rules for using the A1 Technology website at a1tecno.com.
          Please read them carefully.
        </p>
      }
      sections={sections}
    />
  );
}
