"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import { motion, AnimatePresence } from "framer-motion";
import dynamic from "next/dynamic";
import Link from "next/link";
import { RobertVoice, robertDialogue } from "@/lib/robertSpeech";
import { STATS } from "@/data/site";

const AIFaceScene = dynamic(() => import("@/components/three/AIFaceScene"), { ssr: false, loading: () => null });
const MarqueeCarousel = dynamic(() => import("@/components/ui/MarqueeCarousel"), { ssr: false, loading: () => null });

export default function HeroSection() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isActive, setIsActive] = useState(false); // narration session running (opt-in)
  const [currentCaption, setCurrentCaption] = useState("");
  const voiceRef = useRef<RobertVoice | null>(null);

  useEffect(() => {
    return () => {
      voiceRef.current?.destroy();
    };
  }, []);

  const getVoice = () => {
    if (!voiceRef.current) {
      voiceRef.current = new RobertVoice(
        (s) => setIsSpeaking(s),
        (i) => setCurrentCaption(robertDialogue[i]?.caption || ""),
        () => { setIsActive(false); setCurrentCaption(""); }
      );
    }
    return voiceRef.current;
  };

  // Speech only starts when the user explicitly presses the Talk button.
  const handleTalk = () => {
    const v = getVoice();
    v.unmute();
    setIsActive(true);
    v.speak(0);
  };
  const handleStop = () => {
    voiceRef.current?.stop();
    setIsActive(false);
    setCurrentCaption("");
  };
  const handleSkip = () => voiceRef.current?.skip();

  return (
    <>
      {/* ═══════════════ HERO ═══════════════ */}
      <section className="relative min-h-screen overflow-hidden bg-black">
        {/* 3D AI Face Scene */}
        <div className="absolute inset-0 z-0">
          <Suspense fallback={null}>
            <AIFaceScene />
          </Suspense>
        </div>

        {/* Atmospheric glows — blue/cyan tones to match the AI face */}
        <div className="absolute -top-20 -left-20 w-[700px] h-[700px] z-[1] pointer-events-none opacity-50" style={{ background: "radial-gradient(circle, rgba(0,100,255,0.15) 0%, transparent 55%)", filter: "blur(100px)" }} />
        <div className="absolute -bottom-20 -right-20 w-[500px] h-[500px] z-[1] pointer-events-none opacity-40" style={{ background: "radial-gradient(circle, rgba(0,200,255,0.1) 0%, transparent 55%)", filter: "blur(80px)" }} />
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[500px] h-[500px] z-[1] pointer-events-none opacity-20" style={{ background: "radial-gradient(circle, rgba(100,0,200,0.12) 0%, transparent 55%)", filter: "blur(60px)" }} />

        {/* Gradient overlays for text readability */}
        <div className="absolute bottom-0 left-0 right-0 h-48 bg-gradient-to-t from-black to-transparent z-[2]" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black z-[2]" />

        {/* Content overlay — rendered on the server, animated in on the client */}
        <div className="relative z-10 min-h-screen flex flex-col justify-center items-center text-center px-6">
          <div className="max-w-5xl">
            {/* Eyebrow badge */}
            <div className="hero-fade mb-6" style={{ animationDelay: "0.1s" }}>
              <span className="inline-flex items-center gap-2 px-5 py-2 rounded-full border border-[rgba(0,140,255,0.25)] bg-[rgba(0,80,255,0.06)] backdrop-blur-md text-[#00aaff] text-xs uppercase tracking-[0.2em] font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-[#00aaff] animate-pulse" />
                AI-Assisted Enterprise Security
              </span>
            </div>

            {/* Headline */}
            <h1 className="hero-fade text-[clamp(2.5rem,8vw,7.5rem)] font-semibold uppercase leading-[0.92] tracking-[-0.03em]" style={{ animationDelay: "0.2s" }}>
              <span className="block text-white">Next-Generation</span>
              <span className="block bg-gradient-to-r from-[#0088ff] via-[#00ccff] to-[#A100FF] bg-clip-text text-transparent">AI Security</span>
            </h1>

            {/* Subtext */}
            <p className="hero-fade text-[#8ec8ff] text-lg md:text-xl mt-8 max-w-2xl mx-auto leading-relaxed font-light tracking-wide" style={{ animationDelay: "0.3s" }}>
              Assess. Protect. Detect. Respond.
            </p>
            <p className="hero-fade text-[#8babcc] text-sm md:text-base mt-3 max-w-xl mx-auto leading-relaxed font-light" style={{ animationDelay: "0.4s" }}>
              Security engineering, assessments and managed detection &amp; response
              for applications, networks, cloud and infrastructure — delivered from
              offices in five countries.
            </p>

            {/* CTAs — glassmorphism */}
            <div className="hero-fade flex flex-wrap justify-center gap-4 mt-10" style={{ animationDelay: "0.5s" }}>
              <Link
                href="/solutions"
                className="relative px-8 py-3.5 text-sm font-semibold uppercase tracking-wider text-white bg-gradient-to-r from-[#0055cc] to-[#0088ff] rounded-none overflow-hidden transition-all duration-500 hover:shadow-[0_0_30px_rgba(0,136,255,0.4)]"
              >
                Explore Platform
              </Link>
              <Link
                href="/contact"
                className="px-8 py-3.5 text-sm font-semibold uppercase tracking-wider text-[#88bbff] border border-[rgba(0,136,255,0.3)] bg-[rgba(0,50,120,0.1)] backdrop-blur-md rounded-none transition-all duration-500 hover:border-[rgba(0,136,255,0.6)] hover:text-white hover:bg-[rgba(0,80,180,0.15)]"
              >
                Talk to Us
              </Link>
            </div>

            {/* Stats */}
            <div className="hero-fade mt-16 flex flex-wrap justify-center gap-x-10 gap-y-3" style={{ animationDelay: "0.6s" }}>
              {[
                { val: STATS.years, lab: "Years" },
                { val: STATS.partners, lab: "Partners" },
                { val: STATS.projects, lab: "Projects" },
                { val: STATS.clients, lab: "Clients" },
                { val: STATS.countries, lab: "Countries" },
              ].map((s) => (
                <div key={s.lab} className="text-center">
                  <span className="text-[#00aaff] text-2xl md:text-3xl font-semibold block tabular">{s.val}</span>
                  <span className="text-[#8b9bb8] text-xs uppercase tracking-wider">{s.lab}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Scroll indicator */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.5 }}
            className="absolute bottom-8 hidden md:flex flex-col items-center gap-2"
          >
            <span className="text-[#8b9bb8] text-xs uppercase tracking-[0.25em]">Scroll to explore</span>
            <motion.div
              animate={{ y: [0, 6, 0] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
              className="w-5 h-8 border border-white/15 rounded-full flex justify-center pt-2"
            >
              <div className="w-1 h-1.5 bg-[#0088ff] rounded-full" />
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ═══════════════ MARQUEE ═══════════════ */}
      <div className="relative z-20 bg-black">
        <Suspense fallback={null}>
          <MarqueeCarousel />
        </Suspense>
      </div>

      {/* ═══════════════ CAPTION ═══════════════ */}
      <AnimatePresence>
        {currentCaption && isActive && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} className="fixed bottom-28 left-1/2 -translate-x-1/2 z-50 max-w-2xl w-[90%]" aria-live="polite">
            <div className="bg-black/90 backdrop-blur-xl border border-[rgba(0,136,255,0.2)] px-6 py-4 text-center rounded-xl">
              <div className="flex items-center justify-center gap-2 mb-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#00aaff] animate-pulse" />
                <span className="text-[#00aaff] text-xs uppercase tracking-[0.15em] font-medium">AI Security Analyst</span>
              </div>
              <p className="text-white/70 text-sm leading-relaxed">{currentCaption}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ═══════════════ CONTROLS ═══════════════ */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }} className="fixed bottom-12 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 whitespace-nowrap">
        {!isActive ? (
          <button onClick={handleTalk} aria-label="Listen to spoken introduction" className="flex items-center gap-2 px-4 py-2 bg-black/80 backdrop-blur-xl border border-[rgba(0,136,255,0.25)] hover:border-[rgba(0,136,255,0.5)] transition-all rounded-full">
            <svg aria-hidden="true" className="w-3.5 h-3.5 text-[#00aaff]" fill="currentColor" viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/></svg>
            <span className="text-[#00aaff] text-xs uppercase tracking-wider">Listen</span>
          </button>
        ) : (
          <>
            <button onClick={handleStop} aria-label="Stop spoken introduction" className="flex items-center gap-2 px-4 py-2 bg-black/80 backdrop-blur-xl border border-[rgba(0,136,255,0.5)] hover:border-[rgba(0,136,255,0.8)] transition-all rounded-full">
              <svg aria-hidden="true" className="w-3.5 h-3.5 text-[#00aaff]" fill="currentColor" viewBox="0 0 24 24"><path d="M6 6h12v12H6z"/></svg>
              <span className="text-[#00aaff] text-xs uppercase tracking-wider">Stop</span>
              {isSpeaking && <span aria-hidden="true" className="flex gap-0.5">{[0,1,2].map(i=><motion.span key={i} animate={{scaleY:[1,2.5,1]}} transition={{duration:0.35,repeat:Infinity,delay:i*0.08}} className="w-0.5 h-3 bg-[#00aaff] rounded-full origin-bottom"/>)}</span>}
            </button>
            <button onClick={handleSkip} aria-label="Skip to next part" className="p-2 bg-black/80 backdrop-blur-xl border border-white/10 hover:border-white/20 transition-all rounded-full"><svg aria-hidden="true" className="w-3.5 h-3.5 text-[#8b9bb8]" fill="currentColor" viewBox="0 0 24 24"><path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z"/></svg></button>
          </>
        )}
        <Link href="/contact" className="hidden sm:flex items-center gap-2 whitespace-nowrap px-4 py-2 bg-black/80 backdrop-blur-xl border border-white/10 hover:border-white/25 transition-all rounded-full text-white text-xs uppercase tracking-wider">
          <svg aria-hidden="true" className="w-3.5 h-3.5 text-[#00aaff]" fill="currentColor" viewBox="0 0 24 24"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H6l-2 2V4h16v12z"/></svg>
          Talk to an engineer
        </Link>
      </motion.div>
    </>
  );
}
