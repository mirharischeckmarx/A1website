/**
 * Resolve the client IP only from headers we can actually trust.
 *
 * - `x-vercel-forwarded-for` is trusted only when running on Vercel
 *   (`process.env.VERCEL` is set), because Vercel's edge overwrites it.
 * - `x-real-ip` / the LAST `X-Forwarded-For` hop are trusted only when
 *   `TRUST_PROXY=1` (i.e. the app sits behind a reverse proxy we control that
 *   sets/appends these headers). Anywhere else they are client-controlled.
 *
 * Returns `null` when no trustworthy IP is available. Callers must then skip
 * per-IP blocking / rate limiting rather than lumping every visitor into one
 * shared "unknown" bucket (which would let one bad actor block everyone).
 */
export function trustedClientIp(headers: Headers): string | null {
  if (process.env.VERCEL) {
    const v = firstHop(headers.get("x-vercel-forwarded-for"));
    if (v) return v;
  }
  if (process.env.TRUST_PROXY === "1") {
    const real = headers.get("x-real-ip")?.trim();
    if (real) return real;
    const xff = headers.get("x-forwarded-for");
    if (xff) {
      // Last entry is appended by our own proxy; earlier ones are client-controlled.
      const parts = xff.split(",").map((s) => s.trim()).filter(Boolean);
      if (parts.length) return parts[parts.length - 1];
    }
  }
  return null;
}

function firstHop(v: string | null): string | null {
  if (!v) return null;
  const first = v.split(",")[0].trim();
  return first || null;
}
