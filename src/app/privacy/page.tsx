import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/pageMetadata";
import Link from "next/link";
import LegalShell, { PRIVACY_EMAIL, type LegalSection } from "@/components/legal/LegalShell";

export const metadata: Metadata = pageMetadata({
  path: "/privacy",
  title: "Privacy Statement",
  description:
    "How A1 Technology collects, uses and protects personal data, and your rights under the GDPR and India's DPDP Act, 2023.",
  ogDescription: "How A1 Technology handles personal data submitted through this website.",
  image: "/og/privacy.png",
});

const mail = <a href={`mailto:${PRIVACY_EMAIL}`}>{PRIVACY_EMAIL}</a>;

const sections: LegalSection[] = [
  {
    id: "who-we-are",
    title: "Who we are",
    body: (
      <p>
        A1 Technology (&ldquo;A1&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;) provides
        cybersecurity and IT services to businesses. For personal data collected through this
        website, A1 Technology is the data controller (under the GDPR) and the data fiduciary
        (under India&rsquo;s Digital Personal Data Protection Act, 2023, the &ldquo;DPDP
        Act&rdquo;). Our headquarters are at Platina Heights, A26, C Block Phase 2, Sector 62, Noida,
        Uttar Pradesh 201309, India, with offices in the UAE, South Africa, Kenya and the USA.
      </p>
    ),
  },
  {
    id: "data-we-collect",
    title: "Personal data we collect",
    body: (
      <>
        <p>
          <strong>Contact form.</strong> When you use our <Link href="/contact">contact form</Link>{" "}
          we collect your name, work email address, and optionally your company, phone number,
          selected subject and the contents of your message, together with your consent
          confirmation.
        </p>
        <p>
          <strong>Technical data.</strong> Our servers and hosting provider process your IP
          address and basic request information (browser type, pages requested, timestamps) to
          deliver the site, prevent abuse (for example rate-limiting and spam filtering) and keep
          it secure.
        </p>
        <p>
          <strong>Email correspondence.</strong> If you email us directly, we process the
          information you choose to include.
        </p>
        <p>
          We do not knowingly collect special-category or sensitive personal data through this
          website, and we ask that you do not include it in your message.
        </p>
      </>
    ),
  },
  {
    id: "purposes",
    title: "Why we use it and our legal basis",
    body: (
      <ul>
        <li>
          <strong>Responding to your enquiry</strong> and discussing potential services &mdash;
          based on your consent (GDPR Art. 6(1)(a); DPDP Act s. 6) and steps taken at your
          request before entering a contract (GDPR Art. 6(1)(b)).
        </li>
        <li>
          <strong>Securing the website and preventing abuse</strong> &mdash; based on our
          legitimate interests (GDPR Art. 6(1)(f)) and the legitimate uses permitted under the
          DPDP Act.
        </li>
        <li>
          <strong>Meeting legal obligations</strong>, such as record-keeping or responding to
          lawful requests from authorities (GDPR Art. 6(1)(c)).
        </li>
      </ul>
    ),
  },
  {
    id: "sharing",
    title: "Who we share it with",
    body: (
      <>
        <p>We do not sell personal data. We share it only with:</p>
        <ul>
          <li>
            Service providers acting on our instructions, such as our website hosting provider
            and our transactional email provider used to deliver contact-form messages to our
            team;
          </li>
          <li>A1 Technology offices in other countries where needed to answer your enquiry;</li>
          <li>Professional advisers, or authorities where required by law.</li>
        </ul>
      </>
    ),
  },
  {
    id: "transfers",
    title: "International transfers",
    body: (
      <p>
        Because we operate in several countries and use cloud service providers, your data may
        be processed outside the country where you live, including in India and the United
        States. Where the GDPR applies, we rely on appropriate safeguards such as the European
        Commission&rsquo;s Standard Contractual Clauses. Transfers from India are made in line
        with the DPDP Act and any restrictions notified by the Government of India.
      </p>
    ),
  },
  {
    id: "retention",
    title: "How long we keep it",
    body: (
      <ul>
        <li>
          Contact-form enquiries: up to 24 months after our last interaction, unless a business
          relationship follows, in which case contract records are kept as required by law.
        </li>
        <li>Security and server logs: typically no longer than 90 days.</li>
        <li>
          Once you withdraw consent or the purpose is fulfilled, we delete or anonymise your data
          unless we are legally required to keep it.
        </li>
      </ul>
    ),
  },
  {
    id: "rights",
    title: "Your rights",
    body: (
      <>
        <p>Depending on where you live, you may have the right to:</p>
        <ul>
          <li>access the personal data we hold about you and obtain a summary of its processing;</li>
          <li>correct, complete or update inaccurate data;</li>
          <li>request erasure of your data;</li>
          <li>withdraw consent at any time (this does not affect processing already carried out);</li>
          <li>object to or restrict processing, and request data portability (GDPR);</li>
          <li>nominate another person to exercise your rights in the event of death or incapacity (DPDP Act);</li>
          <li>
            lodge a complaint with a supervisory authority &mdash; in the EU/UK your local data
            protection authority, and in India the Data Protection Board of India (after first
            contacting us through our grievance process).
          </li>
        </ul>
        <p>To exercise any right, email {mail}. We will respond within the time required by applicable law.</p>
      </>
    ),
  },
  {
    id: "security",
    title: "How we protect it",
    body: (
      <p>
        We apply technical and organisational measures appropriate to the risk, including
        encryption in transit (HTTPS), access controls, input validation and abuse monitoring.
        No method of transmission or storage is completely secure, but we work to protect your
        data and will notify you and the relevant authorities of a personal data breach where
        the law requires.
      </p>
    ),
  },
  {
    id: "children",
    title: "Children",
    body: (
      <p>
        Our services are intended for businesses. This website is not directed at children, and
        we do not knowingly collect personal data from anyone under 18.
      </p>
    ),
  },
  {
    id: "cookies",
    title: "Cookies and local storage",
    body: (
      <p>
        See our <Link href="/cookies">Cookie Policy</Link> for details of the limited browser
        storage this site uses.
      </p>
    ),
  },
  {
    id: "contact",
    title: "Contact and grievance officer",
    body: (
      <p>
        Questions, requests or complaints about this statement can be sent to our privacy /
        grievance contact at {mail} (marked &ldquo;Attn: Grievance Officer&rdquo;). We aim to
        acknowledge requests within 72 hours and resolve them within 30 days. We may update this statement from time to time; the &ldquo;Last
        updated&rdquo; date above shows when it last changed.
      </p>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <LegalShell
      eyebrow="Legal"
      title="Privacy Statement"
      current="/privacy"
      intro={
        <p>
          This statement explains what personal data A1 Technology collects through this website,
          why we collect it, how long we keep it and the rights you have, including under the EU
          and UK General Data Protection Regulation (GDPR) and India&rsquo;s Digital Personal
          Data Protection Act, 2023.
        </p>
      }
      sections={sections}
    />
  );
}
