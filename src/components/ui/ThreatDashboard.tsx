"use client";

import { useEffect, useRef, useState } from "react";
import { createRenderGate } from "@/lib/three/renderGate";
import { motion } from "framer-motion";

const threatTypes = [
  "Ransomware",
  "Phishing",
  "DDoS",
  "SQL Injection",
  "Zero-Day",
  "APT",
  "Brute Force",
  "Man-in-the-Middle",
];

const regions = ["US-East", "EU-West", "APAC", "ME-UAE", "US-West", "EU-North"];

interface ThreatEntry {
  id: number;
  type: string;
  region: string;
  severity: "Critical" | "High" | "Medium";
  status: "Blocked" | "Mitigated" | "Analyzing";
  timestamp: string;
}

export default function ThreatDashboard() {
  const [threats, setThreats] = useState<ThreatEntry[]>([]);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    // Random, illustrative entries are generated on the client only (after mount)
    // to avoid SSR hydration mismatches.
    const initialTimer = setTimeout(() => {
      const initial: ThreatEntry[] = [];
      for (let i = 0; i < 6; i++) initial.push(generateThreat(i));
      setThreats(initial);
    }, 0);

    // New entries only while on screen, tab visible, and motion is allowed.
    const gate = root ? createRenderGate(root) : null;
    const interval = setInterval(() => {
      if (gate && (!gate.active || gate.reducedMotion)) return;
      setThreats((prev) => [generateThreat(Date.now()), ...prev.slice(0, 5)]);
    }, 3000);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
      gate?.dispose();
    };
  }, []);

  return (
    <div ref={rootRef} className="glass-panel p-6 overflow-hidden relative scanlines" role="img" aria-label="Illustrative threat monitor simulation with randomly generated events; not live data">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <span className="w-2 h-2 rounded-full bg-[#A100FF] motion-safe:animate-pulse" />
          <span className="text-[#B84DFF] text-xs uppercase tracking-[0.2em] font-mono font-semibold">
            Threat Monitor (illustrative)
          </span>
        </div>
        <span className="text-yellow-300 text-xs font-mono uppercase tracking-wider border border-yellow-300/30 px-2 py-0.5 rounded">
          Illustrative simulation
        </span>
      </div>

      {/* Threat feed */}
      <div className="space-y-2">
        {threats.map((threat) => (
          <motion.div
            key={threat.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center justify-between py-2 px-3 bg-black/40 border border-gray-900 rounded text-xs font-mono"
          >
            <div className="flex items-center gap-3">
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  threat.severity === "Critical"
                    ? "bg-red-500"
                    : threat.severity === "High"
                      ? "bg-orange-500"
                      : "bg-yellow-500"
                }`}
              />
              <span className="text-gray-400 w-16 hidden sm:inline">{threat.region}</span>
              <span className="text-white">{threat.type}</span>
            </div>
            <div className="flex items-center gap-3">
              <span
                className={`px-2 py-0.5 rounded text-xs ${
                  threat.status === "Blocked"
                    ? "bg-[rgba(161,0,255,0.1)] text-[#B84DFF]"
                    : threat.status === "Mitigated"
                      ? "bg-blue-500/10 text-blue-400"
                      : "bg-yellow-500/10 text-yellow-400"
                }`}
              >
                {threat.status}
              </span>
              <span className="text-gray-400 hidden sm:inline">{threat.timestamp}</span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Bottom bar */}
      <div className="mt-4 pt-4 border-t border-gray-900 flex justify-between gap-4 text-xs text-gray-400 font-mono">
        <span>ILLUSTRATIVE DATA &middot; NOT A LIVE FEED</span>
        <span className="hidden sm:inline">RANDOMLY GENERATED EVENTS</span>
      </div>
    </div>
  );
}

function generateThreat(id: number): ThreatEntry {
  const severities: ThreatEntry["severity"][] = ["Critical", "High", "Medium"];
  const statuses: ThreatEntry["status"][] = ["Blocked", "Mitigated", "Analyzing"];
  const now = new Date();
  return {
    id,
    type: threatTypes[Math.floor(Math.random() * threatTypes.length)],
    region: regions[Math.floor(Math.random() * regions.length)],
    severity: severities[Math.floor(Math.random() * severities.length)],
    status: statuses[Math.floor(Math.random() * 3)],
    timestamp: `${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}:${now.getSeconds().toString().padStart(2, "0")}`,
  };
}
