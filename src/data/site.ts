/** Site-wide constants and headline stats. */

export const SITE_URL = "https://a1tecno.com";
export const SITE_NAME = "A1 Technology";
export const ORG_ID = `${SITE_URL}/#org`;
export const FOUNDING_YEAR = 2020;
export const LINKEDIN_URL = "https://www.linkedin.com/company/a1-technology/";

/** Whole years in operation, derived from the founding year and today's date. */
export const YEARS_IN_OPERATION = Math.max(1, new Date().getFullYear() - FOUNDING_YEAR);

export const STATS = {
  years: `${YEARS_IN_OPERATION}+`,
  yearsValue: YEARS_IN_OPERATION,
  partners: "40+",
  partnersValue: 40,
  projects: "60+",
  projectsValue: 60,
  clients: "50+",
  clientsValue: 50,
  countries: "5",
  countriesValue: 5,
} as const;
