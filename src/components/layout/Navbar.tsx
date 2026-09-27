"use client";

import { useState, useEffect, useRef, lazy, Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { openCommandPalette, useModKey } from "@/components/fx/CommandPalette";
import { motion, AnimatePresence } from "framer-motion";
import { isLowPowerDevice, prefersReducedMotion } from "@/lib/three/renderGate";

const LOGO_SIZE = 56;

// Declared at module scope; the chunk is only fetched when first rendered.
const Logo3D = lazy(() => import("@/components/three/Logo3D"));

/**
 * The WebGL logo (and with it the whole three.js chunk) is only ever fetched
 * on the home route, after the browser goes idle, and never for
 * reduced-motion or low-power visitors. Everywhere else the static SVG shows.
 */
function useIdleLogo3D(enabled: boolean): boolean {
  const [idle, setIdle] = useState(false);

  useEffect(() => {
    if (!enabled || idle) return;
    if (prefersReducedMotion() || isLowPowerDevice()) return;
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const go = () => setIdle(true);
    if (typeof w.requestIdleCallback === "function") {
      const id = w.requestIdleCallback(go, { timeout: 3000 });
      return () => w.cancelIdleCallback?.(id);
    }
    const t = setTimeout(go, 1500);
    return () => clearTimeout(t);
  }, [enabled, idle]);

  return enabled && idle;
}

function focusableIn(root: HTMLElement | null): HTMLElement[] {
  if (!root) return [];
  return Array.from(
    root.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ),
  );
}

const navLinks = [
  { href: "/services", label: "What We Do" },
  { href: "/solutions", label: "Solutions" },
  { href: "/about", label: "Who We Are" },
  { href: "/technology", label: "Partners" },
  { href: "/cases", label: "Case Studies" },
  { href: "/contact", label: "Contact" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const mod = useModKey();
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const wasOpenRef = useRef(false);
  const showLogo3D = useIdleLogo3D(pathname === "/");
  const [logoReady, setLogoReady] = useState(false);

  const isActive = (href: string) =>
    href === "/"
      ? pathname === "/"
      : pathname === href || !!pathname?.startsWith(`${href}/`);

  useEffect(() => {
    let last = false;
    const onScroll = () => {
      const next = window.scrollY > 50;
      if (next !== last) {
        last = next;
        setScrolled(next);
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Mobile menu: Escape closes; focus moves into the menu on open and back to the toggle on close.
  useEffect(() => {
    if (!mobileOpen) {
      if (wasOpenRef.current) toggleRef.current?.focus();
      wasOpenRef.current = false;
      return;
    }
    wasOpenRef.current = true;
    const raf = requestAnimationFrame(() => {
      menuRef.current?.querySelector<HTMLElement>("a[href]")?.focus();
    });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
        return;
      }
      if (e.key !== "Tab") return;
      // Focus trap: the toggle button + the menu's links.
      const items = [
        ...(toggleRef.current ? [toggleRef.current] : []),
        ...focusableIn(menuRef.current),
      ];
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement as HTMLElement | null;
      const inside = !!active && items.includes(active);
      if (e.shiftKey) {
        if (!inside || active === first) {
          e.preventDefault();
          last.focus();
        }
      } else if (!inside || active === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);

    // Make the rest of the page inert while the modal menu is open.
    const inertTargets = [document.querySelector("main"), document.querySelector("footer")].filter(
      (n): n is HTMLElement => n instanceof HTMLElement && !n.inert,
    );
    inertTargets.forEach((n) => {
      n.inert = true;
    });

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onKey);
      inertTargets.forEach((n) => {
        n.inert = false;
      });
    };
  }, [mobileOpen]);

  return (
    <>
      <nav
        aria-label="Main navigation"
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-500 ${
          scrolled
            ? "bg-black/90 backdrop-blur-xl border-b border-white/5"
            : "bg-transparent"
        }`}
      >
        <div className="max-w-[1920px] mx-auto px-6 md:px-12 lg:px-16 h-16 flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <span
              className="relative block shrink-0"
              style={{ width: LOGO_SIZE, height: LOGO_SIZE }}
            >
              {/* Static mark: shown by default and until the WebGL logo has drawn. */}
              {/* eslint-disable-next-line @next/next/no-img-element -- tiny static SVG; no optimisation needed */}
              <img
                src="/images/brand/a1-orbit.svg"
                alt=""
                width={LOGO_SIZE}
                height={LOGO_SIZE}
                className={`absolute inset-0 w-full h-full p-1.5 transition-opacity duration-300 ${showLogo3D && logoReady ? "opacity-0" : "opacity-100"}`}
              />
              {showLogo3D && (
                <span className="absolute inset-0">
                  <Suspense fallback={null}>
                    <Logo3D size={LOGO_SIZE} onReady={() => setLogoReady(true)} />
                  </Suspense>
                </span>
              )}
            </span>
            <span className="text-white text-lg font-medium tracking-wide">
              A1 Technology
            </span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden lg:flex items-center gap-10">
            {navLinks.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={`text-sm hover:text-white transition-colors duration-300 font-medium ${active ? "text-white" : "text-[#A2A2A0]"}`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            {/* Site search (opens the command palette) */}
            <button
              type="button"
              onClick={openCommandPalette}
              aria-label="Search the site"
              aria-haspopup="dialog"
              className="flex items-center gap-2 p-2 lg:px-3 lg:py-1.5 lg:border lg:border-white/15 lg:rounded-md text-[#A2A2A0] hover:text-white hover:border-white/30 transition-colors"
            >
              <svg
                aria-hidden="true"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-3.5-3.5" />
              </svg>
              <span className="hidden lg:inline text-xs">Search</span>
              <kbd
                aria-hidden="true"
                className="hidden lg:inline text-xs font-mono text-[#A2A2A0] border border-white/15 rounded px-1.5"
              >
                {mod}
                {mod === "Ctrl" ? "+" : ""}K
              </kbd>
            </button>

            {/* Mobile menu button */}
            <button
              ref={toggleRef}
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden flex flex-col gap-1.5 p-2"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              aria-controls="mobile-menu"
            >
              <span
                className={`w-6 h-0.5 bg-white transition-all duration-300 ${mobileOpen ? "rotate-45 translate-y-2" : ""}`}
              />
              <span
                className={`w-6 h-0.5 bg-white transition-all duration-300 ${mobileOpen ? "opacity-0" : ""}`}
              />
              <span
                className={`w-6 h-0.5 bg-white transition-all duration-300 ${mobileOpen ? "-rotate-45 -translate-y-2" : ""}`}
              />
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-menu"
            ref={menuRef}
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-0 z-30 bg-black pt-20 px-6 lg:hidden"
          >
            <div className="flex flex-col gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={isActive(link.href) ? "page" : undefined}
                  onClick={() => setMobileOpen(false)}
                  className="text-3xl text-white font-semibold uppercase tracking-wide py-4 border-b border-white/5 hover:text-[#B84DFF] transition-colors"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
