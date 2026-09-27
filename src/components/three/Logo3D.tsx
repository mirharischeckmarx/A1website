"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { startRenderLoop, cappedPixelRatio } from "@/lib/three/renderGate";

/* ═══════════════════════════════════════════════════════
   "Orbit" mark — anodized violet A, titanium 1, and a
   glowing orbit ring (always-on monitoring).
   Cheap materials (MeshStandard + a few lights, no PMREM),
   rendered through the shared render gate: pauses offscreen /
   hidden, single static frame under reduced motion.
═══════════════════════════════════════════════════════ */

function aShape() {
  const s = new THREE.Shape();
  [[-1, -1.2], [-0.22, 1.2], [0.22, 1.2], [1, -1.2], [0.58, -1.2], [0.42, -0.72], [-0.42, -0.72], [-0.58, -1.2]]
    .forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  const counter = new THREE.Path();
  counter.moveTo(-0.27, -0.32);
  counter.lineTo(0, 0.52);
  counter.lineTo(0.27, -0.32);
  counter.closePath();
  s.holes.push(counter);
  return s;
}

function oneShape() {
  const s = new THREE.Shape();
  [[0.92, 0.6], [1.25, 1.2], [1.6, 1.2], [1.6, -1.2], [1.25, -1.2], [1.25, 0.78]]
    .forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  return s;
}

function extrude(shape: THREE.Shape, depth: number) {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.045,
    bevelSize: 0.045,
    bevelSegments: 3,
    curveSegments: 8,
  });
  g.center();
  return g;
}

interface Logo3DProps {
  /** Square box size in CSS px. Match the static SVG fallback to avoid layout shift. */
  size?: number;
  /** Called after the first frame has been drawn (lets the parent hide its fallback). */
  onReady?: () => void;
}

export default function Logo3D({ size = 56, onReady }: Logo3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const onReadyRef = useRef(onReady);

  useEffect(() => {
    onReadyRef.current = onReady;
  }, [onReady]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || el.querySelector("canvas")) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
    camera.position.set(0, 0, 13);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
    renderer.setSize(size, size);
    renderer.setPixelRatio(cappedPixelRatio(2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.domElement.style.display = "block";
    el.appendChild(renderer.domElement);

    /* ── Lights (replace the RoomEnvironment/PMREM env map) ── */
    scene.add(new THREE.HemisphereLight(0xd9d4ff, 0x1a1030, 1.4));
    const key = new THREE.DirectionalLight(0xffffff, 2.4);
    key.position.set(4, 5, 6);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x9b7bff, 2.6);
    rim.position.set(-6, 3, -4);
    scene.add(rim);
    const fill = new THREE.PointLight(0xa78bfa, 18, 20);
    fill.position.set(0, -2, 5);
    scene.add(fill);

    /* ── Materials ── */
    const anodized = new THREE.MeshStandardMaterial({ color: 0x7c4dff, metalness: 0.55, roughness: 0.3 });
    const titanium = new THREE.MeshStandardMaterial({ color: 0xd4d8df, metalness: 0.6, roughness: 0.28 });
    const glow = new THREE.MeshStandardMaterial({ color: 0xb49bff, emissive: 0x8b5cf6, emissiveIntensity: 2.6, metalness: 0.4, roughness: 0.3 });

    /* ── Mark ── */
    const mark = new THREE.Group();
    const a = new THREE.Mesh(extrude(aShape(), 0.45), anodized);
    const one = new THREE.Mesh(extrude(oneShape(), 0.45), titanium);
    a.position.x = -0.3;
    one.position.x = 1.0;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.07, 10, 72), glow);
    ring.rotation.set(1.2, 0.25, -0.3);
    mark.add(a, one, ring);
    mark.scale.setScalar(0.85);
    scene.add(mark);

    /* ── Interaction (hover tilt) ── */
    let hovered = false;
    let targetX = 0;
    let targetY = 0;
    let t0 = -1;
    let readyFired = false;

    const loop = startRenderLoop(el, (time) => {
      if (t0 < 0) t0 = time;
      const t = (time - t0) / 1000;
      if (!loop.gate.reducedMotion) {
        const idleY = hovered ? targetY : Math.sin(t * 0.4) * 0.45;
        mark.rotation.y += (idleY - mark.rotation.y) * 0.08;
        mark.rotation.x += (targetX - mark.rotation.x) * 0.08;
        ring.rotation.z = -0.3 + t * (hovered ? 1.2 : 0.5);
        glow.emissiveIntensity += ((hovered ? 3.6 : 2.6) - glow.emissiveIntensity) * 0.1;
      } else {
        // Static pose that still responds to hover (one frame per event).
        mark.rotation.y = targetY;
        mark.rotation.x = targetX;
        glow.emissiveIntensity = hovered ? 3.6 : 2.6;
      }
      renderer.render(scene, camera);
      if (!readyFired) {
        readyFired = true;
        onReadyRef.current?.();
      }
    });

    const onEnter = () => {
      hovered = true;
      loop.invalidate();
    };
    const onLeave = () => {
      hovered = false;
      targetX = 0;
      targetY = 0;
      loop.invalidate();
    };
    const onMove = (e: MouseEvent) => {
      const r = el.getBoundingClientRect();
      targetY = ((e.clientX - r.left) / r.width - 0.5) * 0.9;
      targetX = ((e.clientY - r.top) / r.height - 0.5) * -0.6;
      loop.invalidate();
    };
    el.addEventListener("mouseenter", onEnter);
    el.addEventListener("mouseleave", onLeave);
    el.addEventListener("mousemove", onMove);

    return () => {
      loop.dispose();
      el.removeEventListener("mouseenter", onEnter);
      el.removeEventListener("mouseleave", onLeave);
      el.removeEventListener("mousemove", onMove);
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) obj.geometry?.dispose();
      });
      [anodized, titanium, glow].forEach((m) => m.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === el) el.removeChild(renderer.domElement);
    };
  }, [size]);

  // Decorative: the parent link carries the visible text "A1 Technology".
  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="cursor-pointer"
      style={{ width: size, height: size, contain: "layout paint" }}
    />
  );
}
