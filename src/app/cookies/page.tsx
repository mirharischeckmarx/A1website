import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/pageMetadata";
import Link from "next/link";
import LegalShell, { PRIVACY_EMAIL, type LegalSection } from "@/components/legal/LegalShell";

export const metadata: Metadata = pageMetadata({
  path: "/cookies",
  title: "Cookie Policy",
  description:
    "Which cookies and browser storage the A1 Technology website uses, why, and how you can control them.",
  ogDescription: "Cookies and browser storage used on the A1 Technology website.",
  image: "/og/cookies.png",
});

const storageItems = [
  {
    name: "a1-hacker-mode",
    type: "Local storage",
    purpose: "Remembers whether you switched on the optional visual theme.",
    duration: "Until you clear site data",
  },
  {
    name: "a1-snake-best",
    type: "Local storage",
    purpose: "Stores your best score in the mini-game on the 404 page.",
    duration: "Until you clear site data",
  },
];

const sections: LegalSection[] = [
  {
    id: "what",
    title: "What cookies and browser storage are",
    body: (
      <p>
        Cookies are small text files a website places on your device. Similar technologies,
        such as local storage and session storage, let a site remember information in your
        browser. We refer to all of these as &ldquo;cookies&rdquo; in this policy.
      </p>
    ),
  },
  {
    id: "what-we-use",
    title: "What we use",
    body: (
      <>
        <p>
          This website does <strong>not</strong> use advertising, tracking or third-party
          analytics cookies. We only use a small number of strictly necessary or preference
          items, stored in your browser and never sent to us:
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border border-white/10">
            <thead className="bg-white/5 text-white">
              <tr>
                <th scope="col" className="p-3">Name</th>
                <th scope="col" className="p-3">Type</th>
                <th scope="col" className="p-3">Purpose</th>
                <th scope="col" className="p-3">Duration</th>
              </tr>
            </thead>
            <tbody>
              {storageItems.map((i) => (
                <tr key={i.name} className="border-t border-white/10 align-top">
                  <td className="p-3 font-mono text-white">{i.name}</td>
                  <td className="p-3">{i.type}</td>
                  <td className="p-3">{i.purpose}</td>
                  <td className="p-3">{i.duration}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          Our hosting provider may set strictly necessary cookies or process request data to
          deliver the site securely and protect it against abuse.
        </p>
      </>
    ),
  },
  {
    id: "consent",
    title: "Consent",
    body: (
      <p>
        Strictly necessary and functional preference storage does not require consent under the
        EU ePrivacy rules. If we introduce analytics or marketing cookies in future, we will ask
        for your consent first and update this policy.
      </p>
    ),
  },
  {
    id: "control",
    title: "How to control them",
    body: (
      <p>
        You can clear or block cookies and site data at any time in your browser settings.
        Blocking them will not stop the site from working, although some preferences will not be
        remembered.
      </p>
    ),
  },
  {
    id: "more",
    title: "More information",
    body: (
      <p>
        For how we handle personal data more generally, see our{" "}
        <Link href="/privacy">Privacy Statement</Link>. Questions can be sent to{" "}
        <a href={`mailto:${PRIVACY_EMAIL}`}>{PRIVACY_EMAIL}</a>.
      </p>
    ),
  },
];

export default function CookiesPage() {
  return (
    <LegalShell
      eyebrow="Legal"
      title="Cookie Policy"
      current="/cookies"
      intro={
        <p>
          This policy explains the cookies and similar browser storage used on the A1 Technology
          website and how you can manage them.
        </p>
      }
      sections={sections}
    />
  );
}
