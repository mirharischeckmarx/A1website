import { NextResponse, type NextRequest } from "next/server";
import { trustedClientIp } from "@/lib/security/clientIp";

/**
 * Defensive edge proxy (formerly "middleware").
 *
 * Detects common attack patterns and escalates against repeat offenders:
 *   1st strike  →  60-second rate-limit / soft block (HTTP 429)
 *   2nd strike  →  1-hour block (HTTP 403)
 *   3rd+ strike →  24-hour block (HTTP 403)
 *
 * In-memory state is swept on a TTL and size-capped (see sweep/enforceCap),
 * so it cannot grow without bound, but it is per-instance only. For
 * production, replace the offenders/requestLog Maps with Upstash Redis or Vercel KV — Edge
 * functions are stateless and your blocks won't survive a region switch.
 *
 * Client IPs come from src/lib/security/clientIp.ts, which only trusts
 * platform/proxy headers on Vercel or when TRUST_PROXY=1. With no trustworthy
 * IP, attack-pattern requests are still refused one by one, but no strikes,
 * blocks or flood limits are applied (there is no key that identifies the
 * attacker without also catching everyone else).
 *
 * Defensive only. Never performs outbound requests against the attacker.
 */

// Patterns are compiled via RegExp() at module load — avoids regex-literal
// parsing edge cases in the Turbopack edge bundler.
const ATTACK_PATTERNS: { name: string; re: RegExp }[] = [
  // SQL injection probes
  { name: "sqli-union", re: new RegExp("\\bunion\\b\\s+\\bselect\\b", "i") },
  { name: "sqli-or-1", re: new RegExp("\\bor\\b\\s+1\\s*=\\s*1", "i") },
  { name: "sqli-sleep", re: new RegExp("\\b(sleep|benchmark|pg_sleep|waitfor)\\s*\\(", "i") },
  // Comment / stacked-query probes. A bare `--` or `/*` is common in legit
  // URLs (slugs, UTM values), so require SQL context around it:
  //   admin'--   ' or 1#   union/**/select   ; drop table users
  { name: "sqli-comment", re: new RegExp("(['\"`]\\s*\\)?\\s*(--|#(\\s|$)|/\\*)|\\b(union|select|and|or|from|where)\\s*/\\*.*?\\*/\\s*\\w|;\\s*(drop|truncate|alter|delete|insert|update|shutdown|exec)\\s+\\w)", "i") },

  // XSS probes
  { name: "xss-script-tag", re: new RegExp("<\\s*script\\b", "i") },
  { name: "xss-event-handler", re: new RegExp("\\bon(error|load|click|mouseover)\\s*=", "i") },
  { name: "xss-javascript-uri", re: new RegExp("javascript\\s*:", "i") },
  { name: "xss-svg-onload", re: new RegExp("<\\s*svg[^>]*\\bonload\\b", "i") },

  // Path traversal
  { name: "path-traversal", re: new RegExp("(\\.\\./|\\.\\.\\\\|%2e%2e%2f|%2e%2e/)", "i") },

  // Command injection
  { name: "cmd-inject", re: new RegExp("(\\$\\(|;\\s*(cat|ls|wget|curl|nc|bash|sh)\\s)", "i") },

  // Local / Remote file inclusion
  { name: "lfi-etc", re: new RegExp("/etc/(passwd|shadow|hosts)", "i") },
  // Only flag remote URLs passed to classic include-style parameters; plain
  // `?redirect=https://…` / `?utm_source=https://…` must keep working.
  { name: "rfi-http", re: new RegExp("[?&;](file|filename|page|include|inc|require|path|template|tpl|doc|document|folder|dir|root|conf|config|mod|module|lang|style)=\\s*(https?://|ftps?://|php://|phar://|expect://|data:)", "i") },

  // Config / secret probes
  { name: "config-probe", re: new RegExp("/(\\.env|\\.git/|\\.aws/|wp-config\\.php|web\\.config|phpinfo\\.php)", "i") },

  // Server-side template injection
  { name: "ssti", re: new RegExp("\\{\\{\\s*[a-z_]+\\s*\\}\\}|\\$\\{[a-z_]+\\}", "i") },
];

// Scanner / pentest tool User-Agents (real crawlers excluded)
const BAD_UA: string[] = [
  "sqlmap", "nikto", "acunetix", "nessus", "nmap", "masscan",
  "wpscan", "zgrab", "dirb", "gobuster", "ffuf", "metasploit",
];

const STRIKE_BLOCKS_MS = [
  60 * 1000,           // strike 1: 60 seconds
  60 * 60 * 1000,      // strike 2: 1 hour
  24 * 60 * 60 * 1000, // strike 3+: 24 hours
];

type OffenderRecord = {
  strikes: number;
  blockUntil: number;
  lastReason: string;
  firstSeen: number;
};

const offenders = new Map<string, OffenderRecord>();
const requestLog = new Map<string, number[]>();
const FLOOD_WINDOW_MS = 60 * 1000;
// Page/API requests per IP per minute. Generous so offices/campuses/mobile
// carriers behind one NAT address aren't throttled.
const FLOOD_THRESHOLD = 300;

// Memory bounds: sweep expired state periodically and hard-cap map sizes so a
// spray of spoofed/rotating IPs can't grow the isolate's heap without limit.
const OFFENDER_TTL_MS = 24 * 60 * 60 * 1000; // forget strikes 24h after block ends
const SWEEP_INTERVAL_MS = 30 * 1000;
const MAX_TRACKED_IPS = 10_000;
let lastSweep = 0;

function sweep(now: number) {
  if (now - lastSweep < SWEEP_INTERVAL_MS) return;
  lastSweep = now;
  for (const [ip, rec] of offenders) {
    if (rec.blockUntil + OFFENDER_TTL_MS < now) offenders.delete(ip);
  }
  for (const [ip, log] of requestLog) {
    if (log.length === 0 || now - log[log.length - 1] >= FLOOD_WINDOW_MS) requestLog.delete(ip);
  }
}

/** Evict oldest-inserted entries (Map preserves insertion order) above the cap. */
function enforceCap<V>(map: Map<string, V>) {
  if (map.size <= MAX_TRACKED_IPS) return;
  let excess = map.size - MAX_TRACKED_IPS;
  for (const key of map.keys()) {
    if (excess-- <= 0) break;
    map.delete(key);
  }
}

function safeDecode(s: string): string {
  try {
    // Decode twice — many evasion attempts use double-encoding (%252F → %2F → /)
    return decodeURIComponent(decodeURIComponent(s));
  } catch {
    try { return decodeURIComponent(s); } catch { return s; }
  }
}

function detectAttack(req: NextRequest): { name: string; where: string } | null {
  const url = req.nextUrl;
  const raw = url.pathname + url.search;
  const decoded = safeDecode(raw);
  // Normalize `+` to space (URL query convention) so patterns with \s+ match
  const haystack = (raw + " " + decoded + " " + decoded.replace(/\+/g, " ")).toLowerCase();

  for (const { name, re } of ATTACK_PATTERNS) {
    if (re.test(haystack)) return { name, where: "url" };
  }

  for (const [key, val] of req.headers.entries()) {
    if (val.indexOf("\r") !== -1 || val.indexOf("\n") !== -1) {
      return { name: "header-crlf", where: "header:" + key };
    }
  }

  const ua = (req.headers.get("user-agent") || "").toLowerCase();
  for (const sig of BAD_UA) {
    if (ua.indexOf(sig) !== -1) return { name: "bad-ua-" + sig, where: "user-agent" };
  }

  return null;
}

function recordFlood(ip: string, now: number): boolean {
  const log = requestLog.get(ip) || [];
  const recent: number[] = [];
  for (const t of log) {
    if (now - t < FLOOD_WINDOW_MS) recent.push(t);
  }
  recent.push(now);
  // Only the last THRESHOLD+1 timestamps matter for the decision.
  if (recent.length > FLOOD_THRESHOLD + 1) recent.splice(0, recent.length - (FLOOD_THRESHOLD + 1));
  requestLog.delete(ip); // re-insert so insertion order ≈ recency for cap eviction
  requestLog.set(ip, recent);
  enforceCap(requestLog);
  return recent.length > FLOOD_THRESHOLD;
}

function recordStrike(ip: string, reason: string, now: number): OffenderRecord {
  const prev = offenders.get(ip);
  const strikes = (prev?.strikes ?? 0) + 1;
  const blockMs = STRIKE_BLOCKS_MS[Math.min(strikes - 1, STRIKE_BLOCKS_MS.length - 1)];
  const rec: OffenderRecord = {
    strikes,
    blockUntil: now + blockMs,
    lastReason: reason,
    firstSeen: prev?.firstSeen ?? now,
  };
  offenders.delete(ip);
  offenders.set(ip, rec);
  enforceCap(offenders);
  return rec;
}

function logEvent(payload: Record<string, unknown>) {
  console.warn(JSON.stringify({ event: "wafx", ts: new Date().toISOString(), ...payload }));
}

// Generic response: never reveal which rule fired or that a WAF is present.
function deny(status: number, retryMs?: number) {
  const headers = new Headers({
    "Content-Type": "text/plain; charset=utf-8",
    "Cache-Control": "no-store",
  });
  if (retryMs) headers.set("Retry-After", String(Math.ceil(retryMs / 1000)));
  return new NextResponse(
    status === 429 ? "Too many requests" : "Forbidden",
    { status, headers },
  );
}

const ASSET_EXTENSIONS = new Set([
  ".png", ".jpg", ".jpeg", ".webp", ".avif", ".gif", ".svg", ".ico",
  ".css", ".js", ".map", ".woff", ".woff2", ".ttf", ".otf",
  ".mp4", ".webm", ".txt", ".xml", ".webmanifest", ".json",
]);

function isAssetPath(path: string): boolean {
  if (path.indexOf("/_next/") === 0) return true;
  const slash = path.lastIndexOf("/");
  const dot = path.lastIndexOf(".");
  if (dot === -1 || dot < slash) return false;
  return ASSET_EXTENSIONS.has(path.substring(dot).toLowerCase());
}

/**
 * Router prefetches fire in bursts as links scroll into view; don't let them
 * trip the flood limiter. Note: Next strips some internal Flight headers
 * (e.g. `next-router-prefetch`) from the Proxy request, so also check the
 * standard `purpose` / `sec-purpose` headers browsers send for prefetches.
 */
function isPrefetch(req: NextRequest): boolean {
  const h = req.headers;
  if (h.has("next-router-prefetch")) return true;
  const purpose = (h.get("purpose") || h.get("sec-purpose") || h.get("x-purpose") || "").toLowerCase();
  return purpose.indexOf("prefetch") !== -1;
}

export function proxy(req: NextRequest) {
  const path = req.nextUrl.pathname;
  const ip = trustedClientIp(req.headers);
  const now = Date.now();
  sweep(now);

  if (!ip) {
    // No trustworthy client IP: refuse obvious attack payloads per request,
    // but don't strike/block/rate-limit a shared "unknown" key.
    const attack = detectAttack(req);
    if (attack) {
      logEvent({ action: "deny", ip: "untrusted", attack: attack.name, where: attack.where, path });
      return deny(403);
    }
    return NextResponse.next();
  }

  // 1) Already blocked?
  const offender = offenders.get(ip);
  if (offender && offender.blockUntil > now) {
    const retry = offender.blockUntil - now;
    logEvent({ action: "block", ip, strikes: offender.strikes, reason: offender.lastReason, path });
    return deny(offender.strikes === 1 ? 429 : 403, retry);
  }

  // 2) Attack pattern detection (applies to every request, assets included)
  const attack = detectAttack(req);
  if (attack) {
    const rec = recordStrike(ip, attack.name, now);
    logEvent({
      action: "strike",
      ip,
      strikes: rec.strikes,
      attack: attack.name,
      where: attack.where,
      path,
      blockUntilMs: rec.blockUntil - now,
    });
    return deny(rec.strikes === 1 ? 429 : 403, rec.blockUntil - now);
  }

  // 3) Flood detection — static assets and router prefetches don't count
  if (!isAssetPath(path) && !isPrefetch(req) && recordFlood(ip, now)) {
    const rec = recordStrike(ip, "request-flood", now);
    logEvent({ action: "strike", ip, strikes: rec.strikes, attack: "flood", path });
    return deny(429, rec.blockUntil - now);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
