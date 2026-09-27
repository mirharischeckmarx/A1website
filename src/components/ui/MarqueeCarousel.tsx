"use client";

import { useEffect, useRef } from "react";
import { startRenderLoop } from "@/lib/three/renderGate";

const pills = [
  "Cybersecurity", "Zero Trust", "AI-Powered", "Detection & Response",
  "Threat Intelligence", "Cloud Security", "DevSecOps", "SIEM & SOAR",
  "Penetration Testing", "Managed Services", "XDR",
  "Application Security", "Data Protection", "Compliance",
  "Vulnerability Management", "Incident Response", "Network Defense",
  "Identity & Access", "CASB & CNAPP",
];

export default function MarqueeCarousel() {
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let x = 0;
    // Cache the loop width — reading scrollWidth every frame forces layout.
    // Period = one pill set + one gap (gap-3 = 12px).
    const measure = () => (track.scrollWidth + 12) / 2;
    let half = measure();
    let last = 0;
    const animate = (time: number) => {
      // Time-based so speed is the same at 60Hz and 120Hz (~24px/s).
      const dt = last ? Math.min(time - last, 50) : 16.7;
      last = time;
      if (loop.gate.reducedMotion) {
        x = 0;
      } else {
        x -= 0.024 * dt;
        if (half > 0 && -x >= half) x += half;
      }
      track.style.transform = `translate3d(${x}px, 0, 0)`;
    };
    const loop = startRenderLoop(track.parentElement ?? track, animate);
    // Reset dt after a pause so the marquee doesn't jump on resume.
    const unsub = loop.gate.subscribe(() => { last = 0; });
    const onResize = () => {
      half = measure();
      loop.invalidate();
    };
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(onResize) : null;
    ro?.observe(track);
    return () => {
      unsub();
      loop.dispose();
      ro?.disconnect();
    };
  }, []);

  return (
    <div className="overflow-hidden py-5 border-y border-white/[0.04] bg-black/50 backdrop-blur-sm">
      <div ref={trackRef} className="flex gap-3 will-change-transform" style={{ width: "max-content" }}>
        {[false, true].map((duplicate) => (
          // The second set only exists for the seamless loop — hide it from assistive tech.
          <div key={String(duplicate)} className="contents" aria-hidden={duplicate || undefined}>
            {pills.map((pill) => (
              <div
                key={pill}
                className="flex items-center gap-2 px-5 py-2 rounded-full shrink-0 border border-[rgba(161,0,255,0.25)] bg-[rgba(161,0,255,0.06)] hover:bg-[rgba(161,0,255,0.12)] transition-colors"
              >
                <span aria-hidden="true" className="text-[#B84DFF] text-xs">&#9670;</span>
                <span className="text-white/70 text-[13px] font-medium whitespace-nowrap">{pill}</span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
