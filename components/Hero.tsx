"use client";

import { useRef } from "react";
import Image from "next/image";
import dynamic from "next/dynamic";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import HeroSceneFallback from "@/components/HeroSceneFallback";
import { PORTFOLIO_PROFILE } from "@/lib/portfolio";

const HeroScene = dynamic(() => import("./HeroScene"), {
  ssr: false,
  loading: () => <HeroSceneFallback />,
});

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "22%"]);
  const contentY = useTransform(scrollYProgress, [0, 1], [0, 56]);
  const sceneY = useTransform(scrollYProgress, [0, 1], [0, -36]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.72], [1, 0.15]);

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative min-h-[100svh] flex items-center overflow-hidden border-b border-hairline"
    >
      {/* ── Architectural Background Watermark (Parallax Layer) ── */}
      <motion.div
        style={shouldReduceMotion ? undefined : { y: bgY, opacity: heroOpacity }}
        className="pointer-events-none select-none absolute -right-8 md:right-4 top-1/2 -translate-y-1/2 font-display text-[clamp(220px,36vw,540px)] font-extrabold text-bone/[0.025] leading-none tracking-tighter"
        aria-hidden="true"
      >
        YO
      </motion.div>

      {/* ── Main Asymmetric Editorial Grid ── */}
      <div className="relative z-10 w-full mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-12 pt-24 pb-16 md:pt-32 md:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-10 items-center">
          {/* Left 7 Columns — Display Typography, Editorial Portrait Frame, CTAs */}
          <motion.div
            style={shouldReduceMotion ? undefined : { y: contentY, opacity: heroOpacity }}
            className="lg:col-span-7 min-w-0"
          >
            <div className="flex items-center gap-3 mb-5 md:mb-7">
              <span className="inline-block w-6 h-px bg-vermilion" aria-hidden="true" />
              <p className="font-mono text-[10px] sm:text-[11px] text-vermilion tracking-[0.16em] uppercase">
                00 // {PORTFOLIO_PROFILE.meta}
              </p>
            </div>

            <h1 className="font-display font-extrabold leading-[0.88] tracking-[-0.04em] uppercase">
              <span className="block text-[clamp(40px,10.5vw,92px)] lg:text-[clamp(62px,6.4vw,96px)] text-bone">
                {PORTFOLIO_PROFILE.firstName}
              </span>
              <span className="block text-[clamp(40px,10.5vw,92px)] lg:text-[clamp(62px,6.4vw,96px)] text-bone/75">
                {PORTFOLIO_PROFILE.lastName}
              </span>
            </h1>

            {/* Editorial Bio + 1px Framed Portrait Integrated Into Grid */}
            <div className="mt-8 md:mt-10 pt-6 border-t border-hairline flex flex-col sm:flex-row sm:items-end gap-6 sm:gap-8">
              <div className="w-28 sm:w-32 shrink-0 border border-hairline bg-elevated p-1.5">
                <div className="relative aspect-[3/4] w-full overflow-hidden bg-surface">
                  <Image
                    src={PORTFOLIO_PROFILE.profileImage}
                    alt={PORTFOLIO_PROFILE.name}
                    fill
                    priority
                    sizes="(max-width: 640px) 112px, 128px"
                    className="object-cover object-center grayscale contrast-[1.08] hover:grayscale-[0.25] transition-[filter] duration-500"
                  />
                </div>
                <div className="flex justify-between items-center pt-1.5 font-mono text-[8px] text-muted uppercase tracking-wider">
                  <span>FIG.01</span>
                  <span className="text-vermilion">ACTIVE</span>
                </div>
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-bone/90 text-base sm:text-lg font-medium leading-relaxed font-body">
                  {PORTFOLIO_PROFILE.tagline}
                </p>
                <p className="mt-2 text-xs sm:text-sm text-muted leading-relaxed max-w-md">
                  {PORTFOLIO_PROFILE.contactBio}
                </p>

                <div className="flex flex-wrap gap-3 mt-6">
                  <a
                    href="#work"
                    className="inline-flex items-center gap-2.5 px-5 py-3 bg-vermilion text-bg font-mono text-[11px] font-medium tracking-[0.12em] uppercase hover:bg-bone hover:text-bg transition-colors"
                  >
                    <span>01 — View Work</span>
                  </a>
                  <a
                    href={PORTFOLIO_PROFILE.resumeLink}
                    download
                    aria-disabled={PORTFOLIO_PROFILE.resumePending}
                    title="Resume file pending"
                    className="inline-flex items-center gap-2 px-5 py-3 border border-hairline-hover text-bone/85 font-mono text-[11px] tracking-[0.12em] uppercase hover:border-vermilion hover:text-vermilion transition-colors"
                  >
                    <span>Résumé</span>
                    {PORTFOLIO_PROFILE.resumePending && (
                      <span className="text-muted text-[9px]">[PENDING]</span>
                    )}
                  </a>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right 5 Columns — Bespoke 3D Kinetic Architectural Sculpture */}
          <motion.div
            style={shouldReduceMotion ? undefined : { y: sceneY, opacity: heroOpacity }}
            className="lg:col-span-5 min-w-0 relative flex flex-col items-center lg:items-end"
          >
            <div className="relative w-full max-w-[340px] sm:max-w-[390px] lg:max-w-[440px] aspect-square border border-hairline bg-elevated/35">
              {/* Architectural corner datum ticks */}
              <span className="absolute -top-1 -left-1 w-2 h-2 border-t border-l border-vermilion" aria-hidden="true" />
              <span className="absolute -top-1 -right-1 w-2 h-2 border-t border-r border-vermilion" aria-hidden="true" />
              <span className="absolute -bottom-1 -left-1 w-2 h-2 border-b border-l border-vermilion" aria-hidden="true" />
              <span className="absolute -bottom-1 -right-1 w-2 h-2 border-b border-r border-vermilion" aria-hidden="true" />

              <HeroScene />

              <div className="pointer-events-none absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between font-mono text-[9px] tracking-[0.12em] uppercase text-muted/70">
                <span>FIG.02 // KINETIC DATUM</span>
                <span className="hidden sm:inline text-vermilion/80">CURSOR REACTIVE</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
