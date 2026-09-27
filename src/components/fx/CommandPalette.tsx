"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { services, serviceHref } from "@/data/services";

type Item = {
  label: string;
  hint?: string;
  href?: string;
  keywords?: string[];
  action?: () => void;
};

/** Extra search keywords per service slug (titles come from src/data/services.ts). */
const SERVICE_KEYWORDS: Record<string, string[]> = {
  "network-security-solutions": ["network", "firewall", "ngfw", "ransomware", "endpoint"],
  "information-security-solutions": ["infosec", "siem", "soar", "uba", "threat hunting"],
  "data-security-solutions": ["dlp", "data", "classification", "encryption"],
  "cloud-security-solutions": ["cloud", "aws", "azure", "gcp", "casb", "cnapp", "cspm", "zero trust"],
  "application-security-solutions": ["app", "appsec", "sdlc", "code"],
  "network-security-assessment": ["vapt", "pentest", "penetration", "wireless", "active directory"],
  "application-security-assessment": ["owasp", "pentest", "code audit", "mobile"],
  "sap-iot-security-assessment": ["sap", "iot", "abap", "firmware"],
  "managed-services": ["mssp", "mdr", "monitoring", "support", "staffing", "siem", "soar"],
  "quality-technology-services": ["qa", "testing", "observability", "aiops", "automation"],
};

const ITEMS: Item[] = [
  { label: "Home", href: "/", hint: "/", keywords: ["start", "main"] },
  { label: "Services overview", href: "/services", hint: "Services", keywords: ["what we do", "services"] },
  ...services.map((svc) => ({
    label: `Services — ${svc.title}`,
    href: serviceHref(svc.slug),
    hint: svc.category,
    keywords: SERVICE_KEYWORDS[svc.slug] ?? [],
  })),
  { label: "Solutions", href: "/solutions", hint: "What we think", keywords: ["ai", "automation", "cloud", "consulting"] },
  { label: "Case Studies", href: "/cases", hint: "Proof", keywords: ["case", "studies", "results"] },
  { label: "Technology Partners", href: "/technology", hint: "Partners", keywords: ["aws", "azure", "fortinet", "crowdstrike", "vendors"] },
  { label: "About A1", href: "/about", hint: "Company", keywords: ["company", "team", "story"] },
  { label: "Contact", href: "/contact", hint: "Get in touch", keywords: ["email", "phone", "demo", "talk", "sales", "offices"] },
  { label: "Book a security assessment", href: "/contact", hint: "CTA", keywords: ["demo", "assessment", "consult"] },
  { label: "Privacy Statement", href: "/privacy", hint: "Legal", keywords: ["privacy", "gdpr", "data protection", "personal data"] },
  { label: "Terms & Conditions", href: "/terms", hint: "Legal", keywords: ["terms", "conditions", "legal"] },
  { label: "Cookie Policy", href: "/cookies", hint: "Legal", keywords: ["cookies", "tracking"] },
];

function score(item: Item, q: string): number {
  if (!q) return 1;
  const ql = q.toLowerCase();
  const haystack = [item.label, item.hint, ...(item.keywords ?? [])]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  if (item.label.toLowerCase().startsWith(ql)) return 100;
  if (haystack.includes(ql)) return 50;
  let qi = 0;
  for (const ch of haystack) {
    if (qi < ql.length && ch === ql[qi]) qi++;
  }
  return qi === ql.length ? 10 : 0;
}

export const OPEN_PALETTE_EVENT = "a1:open-command-palette";

/** Opens the command palette from anywhere (e.g. the Navbar search button). */
export function openCommandPalette() {
  window.dispatchEvent(new Event(OPEN_PALETTE_EVENT));
}

const noopSubscribe = () => () => {};
function detectMac() {
  const nav = navigator as Navigator & { userAgentData?: { platform?: string } };
  const platform = nav.userAgentData?.platform || nav.platform || nav.userAgent || "";
  return /mac|iphone|ipad|ipod/i.test(platform);
}
/** "⌘" on Apple platforms, "Ctrl" elsewhere (server render assumes "Ctrl"). */
export function useModKey(): string {
  const isMac = useSyncExternalStore(noopSubscribe, detectMac, () => false);
  return isMac ? "⌘" : "Ctrl";
}

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const router = useRouter();
  const mod = useModKey();
  const baseId = useId();
  const listId = `${baseId}-list`;
  const optionId = (i: number) => `${baseId}-opt-${i}`;

  const openPalette = useCallback(() => {
    returnFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setQuery("");
    setSelected(0);
    setOpen(true);
  }, []);

  const closePalette = useCallback(() => {
    setOpen(false);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const isToggle = (e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey);
      if (isToggle) {
        e.preventDefault();
        if (open) closePalette();
        else openPalette();
      } else if (e.key === "Escape" && open) {
        e.preventDefault();
        closePalette();
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_PALETTE_EVENT, openPalette);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_PALETTE_EVENT, openPalette);
    };
  }, [open, openPalette, closePalette]);

  // While open: lock page scroll, focus the input; on close, restore focus.
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    inputRef.current?.focus();
    return () => {
      document.body.style.overflow = prevOverflow;
      const el = returnFocusRef.current;
      if (el && document.contains(el)) el.focus();
    };
  }, [open]);

  const results = useMemo(() => {
    return ITEMS
      .map((it) => ({ it, s: score(it, query) }))
      .filter((r) => r.s > 0)
      .sort((a, b) => b.s - a.s)
      .map((r) => r.it);
  }, [query]);

  // Keep the active option visible.
  useEffect(() => {
    if (!open) return;
    document.getElementById(`${baseId}-opt-${selected}`)?.scrollIntoView({ block: "nearest" });
  }, [open, selected, baseId]);

  if (!open) return null;

  function go(item: Item) {
    returnFocusRef.current = null; // navigating away; don't yank focus back
    setOpen(false);
    if (item.action) item.action();
    else if (item.href) router.push(item.href);
  }

  function trapFocus(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.key !== "Tab" || !dialogRef.current) return;
    const nodes = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
    if (nodes.length === 0) return;
    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  const activeId = results[selected] ? optionId(selected) : undefined;

  return (
    <div
      onClick={(e) => e.target === e.currentTarget && closePalette()}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9000,
        background: "rgba(0,0,0,0.7)",
        backdropFilter: "blur(8px)",
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "center",
        paddingTop: "12vh",
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Search the site"
        onKeyDown={trapFocus}
        style={{
          width: "min(640px, 92vw)",
          background: "#0a0a0a",
          border: "1px solid rgba(161,0,255,0.25)",
          borderRadius: 12,
          boxShadow: "0 30px 80px rgba(0,0,0,0.7), 0 0 0 1px rgba(161,0,255,0.1)",
          overflow: "hidden",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "16px 20px", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#A100FF" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => { setQuery(e.target.value); setSelected(0); }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") { e.preventDefault(); setSelected((s) => Math.min(s + 1, results.length - 1)); }
              else if (e.key === "ArrowUp") { e.preventDefault(); setSelected((s) => Math.max(s - 1, 0)); }
              else if (e.key === "Home") { e.preventDefault(); setSelected(0); }
              else if (e.key === "End") { e.preventDefault(); setSelected(Math.max(results.length - 1, 0)); }
              else if (e.key === "Enter") { e.preventDefault(); if (results[selected]) go(results[selected]); }
            }}
            placeholder="Search the site — services, cases, anything…"
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-activedescendant={activeId}
            aria-autocomplete="list"
            autoComplete="off"
            spellCheck={false}
            style={{
              flex: 1,
              background: "transparent",
              border: "none",
              outline: "none",
              color: "#fff",
              fontSize: 16,
              fontFamily: "inherit",
            }}
            aria-label="Search"
          />
          <button
            type="button"
            onClick={closePalette}
            aria-label="Close search"
            style={{ fontSize: 12, color: "#8a8a88", background: "transparent", border: "1px solid #3a3a3a", borderRadius: 4, padding: "2px 6px", cursor: "pointer", fontFamily: "inherit" }}
          >
            ESC
          </button>
        </div>

        <ul id={listId} role="listbox" aria-label="Results" style={{ listStyle: "none", margin: 0, padding: 8, maxHeight: "50vh", overflowY: "auto" }}>
          {results.length === 0 && (
            <li role="presentation" style={{ padding: "20px 12px", color: "#8a8a88", fontSize: 13 }}>No matches.</li>
          )}
          {results.map((it, i) => (
            <li
              key={it.label}
              id={optionId(i)}
              role="option"
              aria-selected={i === selected}
              onMouseEnter={() => setSelected(i)}
              onClick={() => go(it)}
              style={{
                padding: "10px 12px",
                borderRadius: 8,
                background: i === selected ? "rgba(161,0,255,0.12)" : "transparent",
                cursor: "pointer",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 12,
              }}
            >
              <span style={{ color: "#fff", fontSize: 14 }}>{it.label}</span>
              {it.hint && <span style={{ color: "#8a8a88", fontSize: 12, letterSpacing: 1 }}>{it.hint}</span>}
            </li>
          ))}
        </ul>

        <div aria-hidden="true" style={{ display: "flex", justifyContent: "space-between", padding: "10px 16px", borderTop: "1px solid rgba(255,255,255,0.06)", fontSize: 12, color: "#8a8a88", letterSpacing: 1 }}>
          <span>↑↓ navigate · ↵ select</span>
          <span>{mod}{mod === "Ctrl" ? "+" : ""}K to toggle</span>
        </div>
      </div>
    </div>
  );
}
