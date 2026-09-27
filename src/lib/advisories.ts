import { unstable_cache } from "next/cache";

export const KEV_FEED_URL =
  "https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json";

export interface Advisory {
  cve: string;
  vendor: string;
  product: string;
  dateAdded: string; // YYYY-MM-DD
  url: string;
}

interface KevEntry {
  cveID?: string;
  vendorProject?: string;
  product?: string;
  dateAdded?: string;
}

const CVE_RE = /^CVE-\d{4}-\d{4,}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

async function fetchLatestKev(limit: number): Promise<Advisory[]> {
  // The full catalog is ~2MB (too large for the fetch data cache), so we fetch it
  // uncached and cache only the trimmed result via unstable_cache below.
  const res = await fetch(KEV_FEED_URL, {
    cache: "no-store",
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`CISA KEV fetch failed: ${res.status}`);
  const data = (await res.json()) as { vulnerabilities?: KevEntry[] };
  const list = Array.isArray(data.vulnerabilities) ? data.vulnerabilities : [];

  const items = list
    .filter(
      (v): v is Required<KevEntry> =>
        typeof v.cveID === "string" &&
        CVE_RE.test(v.cveID) &&
        typeof v.dateAdded === "string" &&
        DATE_RE.test(v.dateAdded)
    )
    .sort((a, b) => (a.dateAdded < b.dateAdded ? 1 : a.dateAdded > b.dateAdded ? -1 : 0))
    .slice(0, limit)
    .map((v) => ({
      cve: v.cveID,
      vendor: String(v.vendorProject ?? "").trim().slice(0, 60),
      product: String(v.product ?? "").trim().slice(0, 80),
      dateAdded: v.dateAdded,
      url: `https://nvd.nist.gov/vuln/detail/${v.cveID}`,
    }));

  if (items.length === 0) throw new Error("CISA KEV feed returned no entries");
  return items;
}

/** Latest CISA Known Exploited Vulnerabilities, cached for ~6 hours. Throws on failure (errors are not cached). */
export const getLatestAdvisories = unstable_cache(
  async () => fetchLatestKev(10),
  ["cisa-kev-latest-v1"],
  { revalidate: 21600, tags: ["advisories"] }
);
