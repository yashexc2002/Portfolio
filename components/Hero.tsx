"use client";

import Image from "next/image";
import dynamic from "next/dynamic";
import { FiArrowDownRight, FiArrowUpRight } from "react-icons/fi";
import HeroSceneFallback from "@/components/HeroSceneFallback";
import { PORTFOLIO_PROFILE } from "@/lib/portfolio";

const HeroScene = dynamic(() => import("./HeroScene"), {
  ssr: false,
  loading: () => <HeroSceneFallback />,
});

export default function Hero() {
  return (
    <section
      id="hero"
      className="relative isolate flex min-h-[min(900px,100svh)] items-center overflow-hidden border-b border-hairline bg-bg pt-14 md:pt-16"
    >
      <div
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_76%_48%,rgba(184,215,165,0.12),transparent_38%)]"
        aria-hidden="true"
      />

      <div className="mx-auto grid w-full max-w-[1280px] grid-cols-1 items-center gap-8 px-5 py-16 sm:px-8 md:py-20 lg:grid-cols-12 lg:gap-6 lg:px-12">
        <div className="relative z-10 lg:col-span-7">
          <p className="mb-7 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.16em] text-vermilion">
            <span className="h-1.5 w-1.5 rounded-full bg-vermilion shadow-[0_0_16px_rgba(184,215,165,0.7)]" />
            {PORTFOLIO_PROFILE.meta}
          </p>

          <h1 className="max-w-[850px] font-display text-[clamp(3.4rem,8vw,7.5rem)] font-semibold leading-[0.92] tracking-[-0.065em] text-bone">
            I build
            <br />
            <span className="text-vermilion">digital products</span>
            <br />
            that work.
          </h1>

          <p className="mt-7 max-w-xl text-base leading-7 text-muted sm:text-lg sm:leading-8">
            Full-stack engineering and thoughtful product design, from the first
            idea to a dependable experience people can use.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <a
              href="#products"
              className="group inline-flex items-center gap-3 rounded-full bg-vermilion px-6 py-3.5 text-sm font-semibold text-bg transition-colors hover:bg-bone"
            >
              Explore my products
              <FiArrowDownRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
            </a>
            <a
              href="#projects"
              className="inline-flex items-center gap-2 rounded-full border border-hairline px-6 py-3.5 text-sm font-medium text-bone transition-colors hover:border-hairline-hover hover:text-vermilion"
            >
              View projects
              <FiArrowUpRight className="h-4 w-4" />
            </a>
            <a
              href={PORTFOLIO_PROFILE.resumeLink}
              download
              aria-disabled={PORTFOLIO_PROFILE.resumePending}
              title="Resume file pending"
              className="px-3 py-3 text-sm text-muted transition-colors hover:text-bone"
            >
              Résumé
              {PORTFOLIO_PROFILE.resumePending && (
                <span className="ml-1.5 text-xs">· pending</span>
              )}
            </a>
          </div>

          <div className="mt-12 flex items-center gap-4 border-t border-hairline pt-6">
            <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full border border-hairline">
              <Image
                src={PORTFOLIO_PROFILE.profileImage}
                alt={PORTFOLIO_PROFILE.name}
                fill
                priority
                sizes="48px"
                className="object-cover object-center grayscale"
              />
            </div>
            <div>
              <p className="text-sm font-semibold text-bone">
                {PORTFOLIO_PROFILE.name}
              </p>
              <p className="mt-0.5 text-xs text-muted">
                Building for the web · Open to collaboration
              </p>
            </div>
          </div>
        </div>

        <div className="relative mx-auto aspect-square w-full max-w-[470px] lg:col-span-5 lg:max-w-none">
          <div
            className="absolute inset-[12%] rounded-full bg-vermilion/10 blur-3xl"
            aria-hidden="true"
          />
          <div className="relative h-full w-full">
            <HeroScene />
          </div>
          <p className="absolute bottom-3 right-2 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
            Interactive study
          </p>
        </div>
      </div>
    </section>
  );
}
