"use client";

import { useRef, useState, type ReactNode, type CSSProperties } from "react";

/*
 * Reveal is pure CSS so card content is present and visible in the server
 * HTML (no JS-gated opacity:0). Where supported it is scroll-driven
 * (animation-timeline: view()); elsewhere it plays once on load. It animates
 * the standalone `translate` property so it never fights the hover tilt,
 * which uses `transform`. Disabled under prefers-reduced-motion.
 * React 19 hoists + dedupes this <style> by `href`.
 */
const REVEAL_CSS = `
@keyframes glass-card-reveal { from { opacity: 0; translate: 0 30px; } to { opacity: 1; translate: none; } }
.glass-card-reveal { animation: glass-card-reveal 0.5s ease-out both; animation-delay: var(--glass-card-delay, 0s); }
@supports (animation-timeline: view()) {
  .glass-card-reveal { animation-timeline: view(); animation-range: entry 0% entry 70%; animation-delay: 0s; }
}
@media (prefers-reduced-motion: reduce) { .glass-card-reveal { animation: none; } }
`;

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  delay?: number;
}

export default function GlassCard({
  children,
  className = "",
  hover = true,
  delay = 0,
}: GlassCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [glowPos, setGlowPos] = useState({ x: 50, y: 50 });

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!ref.current || !hover) return;
    const rect = ref.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setTilt({ x: (y - 0.5) * -6, y: (x - 0.5) * 6 });
    setGlowPos({ x: x * 100, y: y * 100 });
  };

  const handleMouseLeave = () => setTilt({ x: 0, y: 0 });

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={
        {
          "--glass-card-delay": `${delay}s`,
          transform: `perspective(600px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
          transformStyle: "preserve-3d",
          transition: "transform 0.2s ease-out",
        } as CSSProperties
      }
      className={`glass-card-reveal glass-panel p-6 relative overflow-hidden group ${hover ? "cursor-pointer" : ""} ${className}`}
    >
      <style href="glass-card-reveal" precedence="default">
        {REVEAL_CSS}
      </style>
      {hover && (
        <div
          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
          style={{
            background: `radial-gradient(circle at ${glowPos.x}% ${glowPos.y}%, rgba(161,0,255,0.08) 0%, transparent 50%)`,
          }}
        />
      )}
      <div style={{ transform: "translateZ(12px)" }}>{children}</div>
    </div>
  );
}
