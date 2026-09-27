"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";

export default function SmartCTA() {
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    let last = false;
    const onScroll = () => {
      const max = document.body.scrollHeight - window.innerHeight;
      const next = max > 0 && window.scrollY / max > 0.4;
      if (next !== last) {
        last = next;
        setVisible(next);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (dismissed) return null;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 40, scale: 0.95 }}
          className="fixed bottom-12 right-6 z-50 max-w-xs"
        >
          <div className="glass-panel p-5 border border-[rgba(161,0,255,0.15)]">
            <button
              type="button"
              onClick={() => setDismissed(true)}
              className="absolute top-1 right-1 w-8 h-8 flex items-center justify-center rounded text-gray-300 hover:text-white hover:bg-white/5 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#A100FF]"
              aria-label="Dismiss contact prompt"
            >
              <span aria-hidden="true">✕</span>
            </button>
            <p className="text-gray-300 text-sm leading-relaxed mb-3 pr-6">
              Questions about your security posture? Talk to our team.
            </p>
            <Link href="/contact" className="cyber-btn cyber-btn-filled text-xs !py-2 !px-4">
              Talk to Us
            </Link>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
