"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";

/**
 * Client-only island for the service hero's WebGL canvas. Kept separate so
 * ServiceDetailLayout (and the 10 service pages) can stay server components.
 */

const ParticleField = dynamic(() => import("@/components/three/ParticleField"), {
  ssr: false,
  loading: () => null,
});

// Domain-specific 3D visualizations
const vizComponents: Record<string, ComponentType> = {
  "data-security": dynamic(() => import("@/components/three/DataSecurityViz"), { ssr: false, loading: () => null }),
  "network-security": dynamic(() => import("@/components/three/NetworkSecurityViz"), { ssr: false, loading: () => null }),
  "cloud-security": dynamic(() => import("@/components/three/CloudSecurityViz"), { ssr: false, loading: () => null }),
  "app-security": dynamic(() => import("@/components/three/AppSecurityViz"), { ssr: false, loading: () => null }),
  "info-security": dynamic(() => import("@/components/three/InfoSecurityViz"), { ssr: false, loading: () => null }),
};

export default function ServiceViz({ visualization }: { visualization?: string }) {
  const Viz = visualization ? vizComponents[visualization] : undefined;
  return Viz ? <Viz /> : <ParticleField density={0.3} />;
}
