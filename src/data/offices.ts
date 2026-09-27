/**
 * Single source of truth for A1 Technology office / contact data.
 * Used by the contact page, contact globe, footer, about page and JSON-LD.
 */

export type Office = {
  /** Display region, e.g. "India" */
  region: string;
  /** City + state/province for display */
  city: string;
  /** Short city name */
  short: string;
  /** ISO 3166-1 alpha-2 country code */
  countryCode: string;
  /** Full country name (schema.org areaServed etc.) */
  countryName: string;
  /** ISO 3166-1 numeric id (used by the globe to highlight the country) */
  countryId: string;
  /** Office role, e.g. "Headquarters" */
  label: string;
  /** Full single-line postal address for display */
  address: string;
  /** Structured address for schema.org PostalAddress */
  postal: {
    streetAddress: string;
    addressLocality: string;
    addressRegion?: string;
    postalCode?: string;
  };
  phone: string;
  fax?: string;
  mobile: string;
  email: string;
  lat: number;
  lng: number;
  /**
   * True when the phone/fax/mobile values are placeholders awaiting real
   * numbers. They are still displayed as plain text, but never as tel: links
   * and never published in structured data.
   */
  placeholderPhones: boolean;
};

export const PRIMARY_EMAIL = "info@a1tecno.com";
/** Main line (UAE mobile), matching the live site. */
export const PRIMARY_PHONE = "+971 56 609 7324";
export const OFFICE_HOURS = "Mon–Fri 09:00–17:30";
export const OFFICE_HOURS_OPENS = "09:00";
export const OFFICE_HOURS_CLOSES = "17:30";
export const OFFICE_DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"] as const;

/** Format a display number for use in a tel: href. */
export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

/** Format a display number as E.164-ish with dashes for schema.org. */
export function schemaPhone(phone: string): string {
  return phone.trim().replace(/\s+/g, "-");
}

export const offices: Office[] = [
  {
    region: "India",
    city: "Noida, Uttar Pradesh",
    short: "Noida",
    countryCode: "IN",
    countryName: "India",
    countryId: "356",
    label: "Headquarters",
    address:
      "Platina Heights, A26, C Block Phase 2, Industrial Area, Sector 62, Noida, UP 201309",
    postal: {
      streetAddress: "Platina Heights, A26, C Block Phase 2, Industrial Area, Sector 62",
      addressLocality: "Noida",
      addressRegion: "Uttar Pradesh",
      postalCode: "201309",
    },
    phone: "+91 120 436 5353",
    fax: "+91 120 436 5354",
    mobile: "+91 97961 44420",
    email: PRIMARY_EMAIL,
    lat: 28.6139,
    lng: 77.3726,
    placeholderPhones: false,
  },
  {
    region: "UAE",
    city: "Dubai",
    short: "Dubai",
    countryCode: "AE",
    countryName: "United Arab Emirates",
    countryId: "784",
    label: "Middle East Hub",
    address: "Rigga Business Centre 1001, Dubai",
    postal: {
      streetAddress: "Rigga Business Centre 1001",
      addressLocality: "Dubai",
    },
    phone: "+971 4 552 4766",
    mobile: "+971 56 609 7324",
    email: PRIMARY_EMAIL,
    lat: 25.2048,
    lng: 55.2708,
    placeholderPhones: false,
  },
  {
    region: "South Africa",
    city: "Centurion, Gauteng",
    short: "Centurion",
    countryCode: "ZA",
    countryName: "South Africa",
    countryId: "710",
    label: "Africa Regional",
    address:
      "1 Landmarks Avenue, Kosmosdaal Ext 11, Samrand, Centurion, Gauteng 0157",
    postal: {
      streetAddress: "1 Landmarks Avenue, Kosmosdaal Ext 11, Samrand",
      addressLocality: "Centurion",
      addressRegion: "Gauteng",
      postalCode: "0157",
    },
    // PLACEHOLDER numbers — replace with real ones.
    phone: "+27 12 657 3184",
    fax: "+27 12 657 3185",
    mobile: "+27 82 419 6273",
    email: PRIMARY_EMAIL,
    lat: -25.8603,
    lng: 28.1894,
    placeholderPhones: true,
  },
  {
    region: "Kenya",
    city: "Nairobi",
    short: "Nairobi",
    countryCode: "KE",
    countryName: "Kenya",
    countryId: "404",
    label: "East Africa",
    address: "Reliance Centre, Nairobi",
    postal: {
      streetAddress: "Reliance Centre",
      addressLocality: "Nairobi",
    },
    // PLACEHOLDER numbers — replace with real ones.
    phone: "+254 20 386 5217",
    fax: "+254 20 386 5218",
    mobile: "+254 712 548 936",
    email: PRIMARY_EMAIL,
    lat: -1.2921,
    lng: 36.8219,
    placeholderPhones: true,
  },
  {
    region: "USA",
    city: "Boston, MA",
    short: "Boston",
    countryCode: "US",
    countryName: "United States",
    countryId: "840",
    label: "Americas Office",
    address: "224 Berkeley Street, 6th Floor, Boston, MA 02116",
    postal: {
      streetAddress: "224 Berkeley Street, 6th Floor",
      addressLocality: "Boston",
      addressRegion: "MA",
      postalCode: "02116",
    },
    // PLACEHOLDER numbers (555-01xx fictional range) — replace with real ones.
    phone: "+1 617 555 0100",
    fax: "+1 617 555 0101",
    mobile: "+1 617 555 0102",
    email: PRIMARY_EMAIL,
    lat: 42.3601,
    lng: -71.0589,
    placeholderPhones: true,
  },
];

export const HQ_OFFICE = offices[0];
