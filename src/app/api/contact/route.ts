import type { NextRequest } from "next/server";
import { escapeHtml, validateContact, type ContactInput } from "@/lib/security/validate";
import { trustedClientIp } from "@/lib/security/clientIp";

/**
 * POST /api/contact — contact-form submission endpoint.
 *
 * Pipeline: same-origin check → per-IP rate limit (only when a trusted client
 * IP is available — see src/lib/security/clientIp.ts / TRUST_PROXY) → content-type + body-size
 * limits → JSON parse → spam traps (honeypot, time-on-form) → shared field
 * validation (validateContact / parseContact) → deliver via Resend HTTP API.
 *
 * Env: RESEND_API_KEY, CONTACT_FROM_EMAIL, CONTACT_TO_EMAIL (see .env.example).
 */

export const runtime = "nodejs";

const MAX_BODY_BYTES = 16 * 1024;
const MIN_FILL_MS = 3000;
const RATE_LIMIT = 5;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RESEND_ENDPOINT = "https://api.resend.com/emails";

// In-memory, per-process sliding window. Adequate for a single instance;
// swap for Redis/KV if the site is deployed across multiple instances.
const hits = new Map<string, number[]>();

function rateLimited(ip: string, now: number): { limited: boolean; retryAfterS: number } {
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  if (recent.length >= RATE_LIMIT) {
    hits.set(ip, recent);
    return { limited: true, retryAfterS: Math.ceil((RATE_WINDOW_MS - (now - recent[0])) / 1000) };
  }
  recent.push(now);
  hits.set(ip, recent);
  // Opportunistic cleanup so the map can't grow without bound.
  if (hits.size > 5000) {
    for (const [k, v] of hits) {
      if (!v.length || now - v[v.length - 1] >= RATE_WINDOW_MS) hits.delete(k);
    }
  }
  return { limited: false, retryAfterS: 0 };
}

function json(body: Record<string, unknown>, status = 200, extra?: Record<string, string>) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store", ...extra },
  });
}

/** Silent "success" for suspected bots — don't tell them which trap fired. */
const silentOk = () => json({ ok: true });

function sameOrigin(req: NextRequest): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true; // non-browser clients; other controls still apply
  try {
    const host = new URL(origin).host;
    return host === req.headers.get("x-forwarded-host") || host === req.headers.get("host");
  } catch {
    return false;
  }
}

function oneLine(s: string): string {
  return s.replace(/[\r\n]+/g, " ").slice(0, 150);
}

function buildEmail(d: ContactInput) {
  const rows: [string, string][] = [
    ["Name", d.name],
    ["Email", d.email],
    ["Company", d.company ?? "—"],
    ["Phone", d.phone ?? "—"],
    ["Subject", d.topic ?? "—"],
  ];
  const text =
    rows.map(([k, v]) => `${k}: ${v}`).join("\n") +
    `\n\nMessage:\n${d.message}\n\n— Sent from the a1tecno.com contact form`;
  const html =
    `<table cellpadding="4" style="font-family:sans-serif;font-size:14px">` +
    rows
      .map(([k, v]) => `<tr><td><strong>${escapeHtml(k)}</strong></td><td>${escapeHtml(v)}</td></tr>`)
      .join("") +
    `</table><p style="font-family:sans-serif;font-size:14px;white-space:pre-wrap">${escapeHtml(d.message)}</p>` +
    `<p style="font-family:sans-serif;font-size:12px;color:#666">Sent from the a1tecno.com contact form</p>`;
  const subject = oneLine(`Website enquiry: ${d.topic ?? "General"} — ${d.name}`);
  return { subject, text, html };
}

export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return json({ ok: false, error: "Forbidden" }, 403);

  const now = Date.now();
  // No trustworthy IP (not on Vercel, TRUST_PROXY unset) → skip the per-IP
  // limit instead of sharing one bucket across every visitor. Honeypot,
  // time-on-form and validation checks below still apply per request.
  const ip = trustedClientIp(req.headers);
  const rl = ip ? rateLimited(ip, now) : { limited: false, retryAfterS: 0 };
  if (rl.limited) {
    return json(
      { ok: false, error: "Too many messages. Please try again later or email info@a1tecno.com." },
      429,
      { "Retry-After": String(rl.retryAfterS) },
    );
  }

  const ctype = req.headers.get("content-type") ?? "";
  if (!ctype.toLowerCase().startsWith("application/json")) {
    return json({ ok: false, error: "Expected application/json" }, 415);
  }
  const declared = Number(req.headers.get("content-length") ?? "0");
  if (declared > MAX_BODY_BYTES) return json({ ok: false, error: "Request too large" }, 413);

  let raw: unknown;
  try {
    const text = await req.text();
    if (Buffer.byteLength(text, "utf8") > MAX_BODY_BYTES) {
      return json({ ok: false, error: "Request too large" }, 413);
    }
    raw = JSON.parse(text);
  } catch {
    return json({ ok: false, error: "Invalid JSON body" }, 400);
  }
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return json({ ok: false, error: "Invalid JSON body" }, 400);
  }
  const body = raw as Record<string, unknown>;

  // Spam trap: honeypot filled → silent "success" (don't reveal the trap).
  if (typeof body.website === "string" && body.website.trim() !== "") return silentOk();
  // Implausibly fast (or missing timing): a real person may just be quick or
  // have autofill, so return a soft, retryable error instead of silently
  // dropping their message.
  const elapsed = body.elapsedMs;
  if (typeof elapsed !== "number" || !Number.isFinite(elapsed) || elapsed < MIN_FILL_MS) {
    return json(
      { ok: false, error: "Please take a moment to review your message and try again." },
      400,
    );
  }

  const result = validateContact(body);
  if (!result.ok) {
    return json({ ok: false, error: "Please correct the highlighted fields.", fieldErrors: result.errors }, 400);
  }
  const data = result.data;

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_FROM_EMAIL;
  const to = process.env.CONTACT_TO_EMAIL;

  if (!apiKey || !from || !to) {
    if (process.env.NODE_ENV !== "production") {
      console.info("[contact] Email delivery not configured; logging submission (dev only):", {
        ...data,
        ip: ip ?? "untrusted",
      });
      return json({ ok: true, dev: true });
    }
    console.error("[contact] Missing RESEND_API_KEY / CONTACT_FROM_EMAIL / CONTACT_TO_EMAIL");
    return json(
      {
        ok: false,
        error: "Our contact form is temporarily unavailable. Please email info@a1tecno.com instead.",
      },
      503,
    );
  }

  const { subject, text, html } = buildEmail(data);
  try {
    const res = await fetch(RESEND_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: to.split(",").map((s) => s.trim()).filter(Boolean),
        reply_to: data.email,
        subject,
        text,
        html,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      // Log status only — never the API key or full provider response.
      console.error("[contact] Resend responded with status", res.status);
      return json(
        { ok: false, error: "We couldn't send your message right now. Please try again shortly." },
        502,
      );
    }
  } catch (err) {
    console.error("[contact] Resend request failed:", err instanceof Error ? err.name : "unknown");
    return json(
      { ok: false, error: "We couldn't send your message right now. Please try again shortly." },
      502,
    );
  }

  return json({ ok: true });
}
