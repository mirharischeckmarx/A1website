import sharp from "sharp";
import { writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const PUBLIC = join(__dirname, "..", "public");
const OG_DIR = join(PUBLIC, "og");
mkdirSync(OG_DIR, { recursive: true });

const W = 1200;
const H = 630;

function escapeXml(s) {
  return s.replace(/[<>&'"]/g, (c) => ({
    "<": "&lt;",
    ">": "&gt;",
    "&": "&amp;",
    "'": "&apos;",
    '"': "&quot;",
  }[c]));
}

function buildSvg({ eyebrow, line1, line2, tagline, badge }) {
  // Headline must stay clear of the logo mark (x ≈ 780+): shrink long lines.
  const longest = Math.max(line1.length, line2.length);
  const size = longest > 13 ? Math.max(56, Math.floor((84 * 13) / longest)) : 84;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <radialGradient id="glow" cx="50%" cy="40%" r="60%">
      <stop offset="0%" stop-color="#A100FF" stop-opacity="0.35" />
      <stop offset="60%" stop-color="#A100FF" stop-opacity="0.05" />
      <stop offset="100%" stop-color="#000000" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="purpleLine" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#A100FF" stop-opacity="0" />
      <stop offset="50%" stop-color="#A100FF" stop-opacity="1" />
      <stop offset="100%" stop-color="#A100FF" stop-opacity="0" />
    </linearGradient>
    <pattern id="grid" x="0" y="0" width="60" height="60" patternUnits="userSpaceOnUse">
      <path d="M 60 0 L 0 0 0 60" fill="none" stroke="#A100FF" stroke-width="1" stroke-opacity="0.05" />
    </pattern>
    <linearGradient id="markA" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a88bff" /><stop offset="1" stop-color="#5b2fd0" /></linearGradient>
    <linearGradient id="markOne" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eef1f6" /><stop offset="1" stop-color="#8a93a0" /></linearGradient>
  </defs>

  <rect width="${W}" height="${H}" fill="#000000" />
  <rect width="${W}" height="${H}" fill="url(#grid)" />
  <rect width="${W}" height="${H}" fill="url(#glow)" />

  <rect x="0" y="20" width="${W}" height="2" fill="url(#purpleLine)" opacity="0.6" />
  <rect x="0" y="${H - 22}" width="${W}" height="2" fill="url(#purpleLine)" opacity="0.6" />

  <g transform="translate(80, 100)">
    <rect x="0" y="0" width="6" height="36" fill="#A100FF" />
    <text x="22" y="28" font-family="-apple-system, system-ui, sans-serif"
          font-size="20" font-weight="500" fill="#A100FF"
          letter-spacing="6">${escapeXml(eyebrow)}</text>
  </g>

  <text x="80" y="290" font-family="-apple-system, system-ui, sans-serif"
        font-size="${size}" font-weight="700" fill="#ffffff" letter-spacing="-2">
    ${escapeXml(line1)}
  </text>
  <text x="80" y="390" font-family="-apple-system, system-ui, sans-serif"
        font-size="${size}" font-weight="700" fill="#A100FF" letter-spacing="-2">
    ${escapeXml(line2)}
  </text>

  <text x="80" y="470" font-family="-apple-system, system-ui, sans-serif"
        font-size="28" font-weight="400" fill="#A2A2A0">
    ${escapeXml(tagline)}
  </text>

  <g transform="translate(80, 530)">
    <circle cx="6" cy="6" r="6" fill="#A100FF" />
    <text x="22" y="12" font-family="-apple-system, system-ui, sans-serif"
          font-size="16" font-weight="500" fill="#ffffff" letter-spacing="3">
      ${escapeXml(badge)}
    </text>
  </g>

  <g transform="translate(${W - 420}, 155) scale(5)">
    <g transform="rotate(-18 32 32)"><ellipse cx="32" cy="32" rx="29" ry="9" fill="none" stroke="#8b5cf6" stroke-width="1.6" opacity=".55" /></g>
    <path fill="url(#markA)" fill-rule="evenodd" d="M11.2 51.2 23.7 12.8h7l12.5 38.4h-6.7l-2.6-7.7H20.5l-2.6 7.7zM22.9 37.1h8.6l-4.3-13.4z" />
    <path fill="url(#markOne)" d="M42.6 22.4 47.8 12.8h5.6v38.4h-5.6V19.5z" />
    <g transform="rotate(-18 32 32)"><path d="M3 32A29 9 0 0 0 61 32" fill="none" stroke="#b49bff" stroke-width="1.6" stroke-linecap="round" /></g>
  </g>
</svg>`;
}

const pages = [
  {
    slug: "home",
    out: join(PUBLIC, "og-image.png"),
    eyebrow: "A1 TECHNOLOGY",
    line1: "Enterprise",
    line2: "Cybersecurity.",
    tagline: "Cloud · Network · Application · Data — protected.",
    badge: "5 COUNTRIES · 40+ PARTNERS · 50+ CLIENTS",
  },
  {
    slug: "about",
    out: join(OG_DIR, "about.png"),
    eyebrow: "ABOUT A1",
    line1: "Global Cyber",
    line2: "Resilience.",
    tagline: "Building enterprise-grade defenses since 2020.",
    badge: "5 COUNTRIES · 40+ PARTNERS · 60+ PROJECTS",
  },
  {
    slug: "cases",
    out: join(OG_DIR, "cases.png"),
    eyebrow: "CASE STUDIES",
    line1: "Real Threats.",
    line2: "Real Defenses.",
    tagline: "Banking, government, healthcare — proven outcomes.",
    badge: "RANSOMWARE · ZERO TRUST · COMPLIANCE",
  },
  {
    slug: "contact",
    out: join(OG_DIR, "contact.png"),
    eyebrow: "CONTACT",
    line1: "Talk to the",
    line2: "Engineers.",
    tagline: "Direct access to certified security experts. No scripts.",
    badge: "NOIDA · DUBAI · CENTURION · NAIROBI · BOSTON",
  },
  {
    slug: "services",
    out: join(OG_DIR, "services.png"),
    eyebrow: "SERVICES",
    line1: "Full-Spectrum",
    line2: "Security.",
    tagline: "Network · Cloud · Application · Data · MDR.",
    badge: "SIEM · SOAR · XDR · DLP · MSSP · NGFW",
  },
  {
    slug: "solutions",
    out: join(OG_DIR, "solutions.png"),
    eyebrow: "SOLUTIONS",
    line1: "Enterprise IT,",
    line2: "End to End.",
    tagline: "Managed services, cloud migration, AI, custom software.",
    badge: "AWS · AZURE · GCP · AI · AUTOMATION",
  },
  {
    slug: "technology",
    out: join(OG_DIR, "technology.png"),
    eyebrow: "PARTNERS",
    line1: "Best-in-Class",
    line2: "Stack.",
    tagline: "40+ industry-leading technology partners.",
    badge: "AWS · AZURE · CROWDSTRIKE · FORTINET · CHECK POINT",
  },
  // ── Service detail pages (/services/<slug>) ──
  ...[
    ["managed-services", "MANAGED SERVICES", "Managed", "Security.", "Implementation · Support · MDR · Staffing.", "SLA-BACKED SUPPORT · SIEM · SOAR"],
    ["network-security-assessment", "NETWORK SECURITY ASSESSMENT", "Network", "Assessment.", "VAPT · Wireless · Architecture · Hardening.", "VAPT · FIREWALL REVIEW · ACTIVE DIRECTORY"],
    ["network-security-solutions", "NETWORK SECURITY SOLUTIONS", "Network", "Defences.", "Anti-ransomware · Endpoint · Vulnerability mgmt.", "EDR · DNS SECURITY · MALWARE ANALYSIS"],
    ["application-security-assessment", "APPLICATION SECURITY ASSESSMENT", "AppSec", "Testing.", "Web, mobile & API pen tests · Code review.", "THREAT MODELLING · RISK RATINGS · RETEST"],
    ["application-security-solutions", "APPLICATION SECURITY SOLUTIONS", "AppSec", "Tooling.", "SAST · DAST · SCA · WAF · DevSecOps.", "ASPM · RASP · MANAGED APPSEC"],
    ["cloud-security-solutions", "CLOUD SECURITY", "Cloud", "Security.", "Zero trust · CASB · CNAPP · CSPM · IAM.", "AWS · AZURE · GCP · KUBERNETES"],
    ["data-security-solutions", "DATA SECURITY", "Data", "Security.", "Discovery · Classification · DLP · Web gateway.", "PII · PHI · PCI"],
    ["information-security-solutions", "INFORMATION SECURITY", "SIEM, SOAR &", "Threat Hunting.", "Analytics · Encryption · Cyber risk scoring.", "SIEM · SOAR · UBA · MITRE ATT&CK"],
    ["quality-technology-services", "QUALITY TECHNOLOGY", "Quality", "Engineering.", "Observability · AI engineering · Automation.", "QE · OBSERVABILITY · AIOPS · RPA"],
    ["sap-iot-security-assessment", "SAP & IOT SECURITY", "SAP & IoT", "Security.", "SAP VAPT · ABAP review · Firmware analysis.", "SAP · HANA · FIORI · MQTT · BLE"],
  ].map(([slug, eyebrow, line1, line2, tagline, badge]) => ({
    slug,
    out: join(OG_DIR, `${slug}.png`),
    eyebrow,
    line1,
    line2,
    tagline,
    badge,
  })),
  // ── Legal pages ──
  {
    slug: "privacy",
    out: join(OG_DIR, "privacy.png"),
    eyebrow: "LEGAL",
    line1: "Privacy",
    line2: "Statement.",
    tagline: "How we collect, use and protect personal data.",
    badge: "GDPR · DPDP ACT 2023",
  },
  {
    slug: "terms",
    out: join(OG_DIR, "terms.png"),
    eyebrow: "LEGAL",
    line1: "Terms &",
    line2: "Conditions.",
    tagline: "The rules for using the A1 Technology website.",
    badge: "A1TECNO.COM",
  },
  {
    slug: "cookies",
    out: join(OG_DIR, "cookies.png"),
    eyebrow: "LEGAL",
    line1: "Cookie",
    line2: "Policy.",
    tagline: "Cookies and browser storage used on this site.",
    badge: "A1TECNO.COM",
  },
];

for (const p of pages) {
  const svg = buildSvg(p);
  writeFileSync(p.out.replace(/\.png$/, ".svg"), svg);
  await sharp(Buffer.from(svg))
    .png({ quality: 90, compressionLevel: 9 })
    .toFile(p.out);
  console.log("Wrote", p.out);
}
