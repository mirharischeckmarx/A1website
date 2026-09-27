"use client";

import { useEffect, useState } from "react";

interface Advisory {
  cve: string;
  vendor: string;
  product: string;
  dateAdded: string;
  url: string;
}

function formatDate(iso: string) {
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });
}

export default function ThreatTicker() {
  const [items, setItems] = useState<Advisory[] | null>(null);

  useEffect(() => {
    const ctrl = new AbortController();
    fetch("/api/advisories", { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((data: { items?: Advisory[] }) => {
        const list = Array.isArray(data.items) ? data.items : [];
        setItems(list);
      })
      .catch(() => {
        if (!ctrl.signal.aborted) setItems([]);
      });
    return () => ctrl.abort();
  }, []);

  // Hide entirely until real data is available (or if the fetch fails) — never show placeholder data.
  if (!items || items.length === 0) return null;

  return (
    <section
      aria-label="CISA Known Exploited Vulnerabilities: latest additions"
      className="a1-threat-ticker"
      style={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        height: 30,
        background: "rgba(8,0,12,0.92)",
        borderTop: "1px solid rgba(161,0,255,0.25)",
        backdropFilter: "blur(8px)",
        overflow: "hidden",
        zIndex: 30,
        fontFamily: "var(--font-geist-mono, ui-monospace, monospace)",
        fontSize: 12,
        color: "#ddd",
        display: "flex",
        alignItems: "center",
        gap: 0,
      }}
    >
      <a
        href="https://www.cisa.gov/known-exploited-vulnerabilities-catalog"
        target="_blank"
        rel="noopener noreferrer"
        style={{
          flexShrink: 0,
          background: "linear-gradient(90deg, #0a0a0a, #050505)",
          color: "#00FFE0",
          padding: "4px 14px",
          letterSpacing: 1.5,
          fontWeight: 700,
          fontSize: 12,
          height: "100%",
          display: "flex",
          alignItems: "center",
          gap: 8,
          borderRight: "1px solid rgba(0, 255, 224, 0.25)",
          textDecoration: "none",
          whiteSpace: "nowrap",
        }}
      >
        <span
          aria-hidden="true"
          className="a1-threat-ticker-dot"
          style={{
            width: 6,
            height: 6,
            borderRadius: "50%",
            background: "#00FFE0",
            boxShadow: "0 0 10px #00FFE0",
            animation: "tickerPulse 1.4s ease-in-out infinite",
          }}
        />
        CISA KEV<span className="a1-threat-ticker-long"> · Latest exploited vulnerabilities</span>
      </a>

      <div
        style={{
          flex: 1,
          overflow: "hidden",
          maskImage: "linear-gradient(90deg, transparent 0, #000 5%, #000 95%, transparent 100%)",
          WebkitMaskImage: "linear-gradient(90deg, transparent 0, #000 5%, #000 95%, transparent 100%)",
        }}
      >
        <ul
          className="a1-threat-ticker-track"
          style={{
            display: "flex",
            gap: 40,
            whiteSpace: "nowrap",
            animation: "tickerScroll 90s linear infinite",
            paddingLeft: 24,
            margin: 0,
            listStyle: "none",
          }}
        >
          {[...items, ...items].map((it, i) => {
            const dup = i >= items.length;
            return (
              <li key={i} aria-hidden={dup || undefined} style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
                <a
                  href={it.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  tabIndex={dup ? -1 : undefined}
                  style={{ display: "inline-flex", alignItems: "center", gap: 10, color: "inherit", textDecoration: "none" }}
                >
                  <span style={{ color: "#ff9a30", fontWeight: 700, letterSpacing: 1, fontVariantNumeric: "tabular-nums" }}>{it.cve}</span>
                  <span style={{ color: "#c8c8c8" }}>
                    {it.vendor} {it.product}
                  </span>
                  <span style={{ color: "#8a8a88" }}>added {formatDate(it.dateAdded)}</span>
                </a>
                <span aria-hidden="true" style={{ color: "#00FFE0", opacity: 0.25 }}>◆</span>
              </li>
            );
          })}
        </ul>
      </div>

      <style>{`
        @keyframes tickerScroll { from { transform: translateX(0) } to { transform: translateX(-50%) } }
        @keyframes tickerPulse { 0%,100% { opacity: 1 } 50% { opacity: 0.3 } }
        .a1-threat-ticker-track:hover, .a1-threat-ticker-track:focus-within { animation-play-state: paused !important; }
        .a1-threat-ticker a:hover span { text-decoration: underline; }
        @media (max-width: 640px) { .a1-threat-ticker-long { display: none; } }
        @media (prefers-reduced-motion: reduce) {
          .a1-threat-ticker-track, .a1-threat-ticker-dot { animation: none !important; }
          .a1-threat-ticker > div { overflow-x: auto !important; }
        }
      `}</style>
    </section>
  );
}
