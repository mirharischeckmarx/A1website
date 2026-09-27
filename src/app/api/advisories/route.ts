import { getLatestAdvisories } from "@/lib/advisories";

// Rendered on request; the upstream CISA data itself is cached for 6h via
// unstable_cache in getLatestAdvisories(), so this avoids baking a failed
// build-time fetch into a static response.
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const items = await getLatestAdvisories();
    return Response.json(
      { source: "CISA Known Exploited Vulnerabilities Catalog", items },
      {
        headers: {
          "Cache-Control": "public, max-age=900, s-maxage=21600, stale-while-revalidate=3600",
        },
      }
    );
  } catch {
    return Response.json(
      { items: [] },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }
}
