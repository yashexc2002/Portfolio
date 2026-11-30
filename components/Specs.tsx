"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { FiArrowUpRight } from "react-icons/fi";
import {
  DSA_STATS,
  EDUCATION_DATA,
  PORTFOLIO_PROFILE,
  SKILLS_DATA,
} from "@/lib/portfolio";

export default function Specs() {
  const reduceMotion = useReducedMotion();

  const revealProps = reduceMotion
    ? {}
    : {
        initial: { opacity: 0, y: 18 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount: 0.15 },
        transition: { duration: 0.45, ease: "easeOut" as const },
      };

  return (
    <section id="craft" className="border-b border-hairline">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-12 py-[clamp(72px,9vw,132px)]">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12 lg:mb-16">
          <div>
            <p className="font-mono text-[11px] text-vermilion tracking-[0.14em] uppercase mb-3 flex items-center gap-3">
              <span className="inline-block w-8 h-px bg-vermilion" aria-hidden="true" />
              02 — Specification Sheet
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-bone">
              Technical Index
            </h2>
          </div>
          <p className="font-mono text-[10px] tracking-[0.14em] uppercase text-muted">
            CAPABILITIES · EDUCATION · ALGORITHMS
          </p>
        </div>

        {/* 3-Column Studio Specification Grid */}
        <motion.div
          {...revealProps}
          className="grid grid-cols-1 md:grid-cols-3 border-t border-l border-hairline"
        >
          {/* ── Column 01: Core Capabilities (Skills) ── */}
          <div className="border-r border-b border-hairline p-6 sm:p-8 bg-elevated/35">
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-hairline">
              <h3 className="font-mono text-[10px] text-muted tracking-[0.16em] uppercase">
                01 // Capabilities
              </h3>
              <span className="font-mono text-[10px] text-vermilion">
                {String(SKILLS_DATA.length).padStart(2, "0")}
              </span>
            </div>

            <ul className="divide-y divide-hairline list-none m-0 p-0">
              {SKILLS_DATA.map((skill, idx) => (
                <li
                  key={skill}
                  className="group relative flex items-center justify-between py-4 transition-colors"
                >
                  <div className="flex items-baseline gap-3.5">
                    <span className="font-mono text-[10px] text-vermilion/60 group-hover:text-vermilion transition-colors">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span className="text-sm sm:text-base font-medium text-bone/85 group-hover:text-bone group-hover:translate-x-1 transition-all duration-200">
                      {skill}
                    </span>
                  </div>
                  <span
                    className="w-2 h-px bg-vermilion opacity-0 group-hover:opacity-100 group-hover:w-5 transition-all duration-200"
                    aria-hidden="true"
                  />
                </li>
              ))}
            </ul>
          </div>

          {/* ── Column 02: Academic Log (Education) ── */}
          <div className="border-r border-b border-hairline p-6 sm:p-8 bg-elevated/35">
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-hairline">
              <h3 className="font-mono text-[10px] text-muted tracking-[0.16em] uppercase">
                02 // Education
              </h3>
              <span className="font-mono text-[10px] text-vermilion">
                {String(EDUCATION_DATA.length).padStart(2, "0")}
              </span>
            </div>

            <div className="space-y-6">
              {EDUCATION_DATA.map((item) => (
                <article
                  key={item.degree}
                  className="group relative pl-4 border-l border-hairline hover:border-vermilion transition-colors duration-200 py-1"
                >
                  <span
                    className={`inline-block font-mono text-[9px] tracking-[0.14em] uppercase px-2 py-0.5 border mb-2.5 ${
                      item.status === "Pursuing"
                        ? "border-vermilion/50 text-vermilion bg-vermilion-dim"
                        : "border-hairline text-muted"
                    }`}
                  >
                    {item.status}
                  </span>
                  <h4 className="text-sm sm:text-base font-semibold text-bone/90 group-hover:text-bone leading-snug transition-colors">
                    {item.degree}
                  </h4>
                  <p className="font-mono text-[11px] text-muted mt-1.5">
                    {item.institute}
                  </p>
                </article>
              ))}
            </div>
          </div>

          {/* ── Column 03: Algorithmic Profile (DSA) ── */}
          <div className="border-r border-b border-hairline p-6 sm:p-8 bg-elevated/35 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-4 mb-6 border-b border-hairline">
                <h3 className="font-mono text-[10px] text-muted tracking-[0.16em] uppercase">
                  03 // Algorithmic Profile
                </h3>
                <span className="font-mono text-[10px] text-vermilion">
                  JS · C++
                </span>
              </div>

              <p className="text-xs sm:text-sm text-muted leading-relaxed mb-8">
                {PORTFOLIO_PROFILE.dsaBio}
              </p>
            </div>

            <div className="border-t border-hairline divide-y divide-hairline">
              {DSA_STATS.map((stat) => (
                <Link
                  key={stat.platform}
                  href={stat.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between py-4 hover:bg-surface/60 px-2 -mx-2 transition-colors"
                >
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-[11px] uppercase tracking-wider text-bone/90 group-hover:text-vermilion transition-colors">
                        {stat.platform}
                      </span>
                      <FiArrowUpRight
                        className="w-3 h-3 text-muted opacity-0 group-hover:opacity-100 group-hover:text-vermilion transition-all"
                        aria-hidden="true"
                      />
                    </div>
                    <span className="font-mono text-[10px] text-muted/70">
                      {stat.metric}
                    </span>
                  </div>
                  <span className="font-display text-2xl sm:text-3xl font-extrabold text-vermilion tracking-tight">
                    {stat.value}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
