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
        initial: { opacity: 0, y: 6 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount: 0.15 },
        transition: { duration: 0.18, ease: "easeOut" as const },
      };

  return (
    <section id="about" className="border-b border-hairline bg-bg">
      <div className="mx-auto max-w-[1280px] px-5 py-24 sm:px-8 md:py-32 lg:px-12">
        {/* Section Header */}
        <div className="mb-10 flex flex-col gap-5 sm:mb-14 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.16em] text-vermilion">
              03 / About
            </p>
            <h2 className="font-display text-4xl font-semibold tracking-[-0.05em] text-bone sm:text-5xl lg:text-6xl">
              A little about
              <span className="text-muted"> how I work.</span>
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-6 text-muted">
            The tools I use, what I&apos;m learning, and a little beyond the
            screen.
          </p>
        </div>

        <motion.div
          {...revealProps}
          className="grid grid-cols-1 gap-4 lg:grid-cols-[1.2fr_0.8fr]"
        >
          <div className="rounded-3xl border border-hairline bg-elevated p-6 sm:p-8">
            <div className="mb-6 flex items-center justify-between border-b border-hairline pb-4">
              <h3 className="text-sm font-medium text-bone">
                Core capabilities
              </h3>
              <span className="font-mono text-[10px] text-vermilion">
                {String(SKILLS_DATA.length).padStart(2, "0")}
              </span>
            </div>

            <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
              {SKILLS_DATA.map((skill) => (
                <li key={skill}>
                  <span className="inline-flex rounded-full border border-hairline bg-bg/70 px-3.5 py-2 text-sm text-bone/90">
                    {skill}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-10 border-t border-hairline pt-6">
              <h3 className="mb-5 text-sm font-medium text-bone">Education</h3>
              <div className="space-y-5">
                {EDUCATION_DATA.map((item) => (
                  <article
                    key={item.degree}
                    className="border-l border-hairline pl-4 transition-colors hover:border-vermilion"
                  >
                    <span
                      className={`mb-2 inline-flex rounded-full border px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.1em] ${
                        item.status === "Pursuing"
                          ? "border-vermilion/40 bg-vermilion-dim text-vermilion"
                          : "border-hairline text-muted"
                      }`}
                    >
                      {item.status}
                    </span>
                    <h4 className="text-sm font-medium leading-snug text-bone">
                      {item.degree}
                    </h4>
                    <p className="mt-1.5 text-xs text-muted">
                      {item.institute}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-3xl border border-hairline bg-elevated p-6 sm:p-8">
            <div>
              <div className="mb-6 flex items-center justify-between border-b border-hairline pb-4">
                <h3 className="text-sm font-medium text-bone">
                  Outside the build
                </h3>
                <span className="font-mono text-[10px] text-vermilion">
                  JS · C++
                </span>
              </div>

              <p className="mb-8 text-sm leading-7 text-muted">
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
                  className="group -mx-2 flex items-center justify-between rounded-xl px-3 py-4 transition-colors hover:bg-surface/60"
                >
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-medium text-bone/90 transition-colors group-hover:text-vermilion">
                        {stat.platform}
                      </span>
                      <FiArrowUpRight
                        className="w-3 h-3 text-muted opacity-0 group-hover:opacity-100 group-hover:text-vermilion transition-all"
                        aria-hidden="true"
                      />
                    </div>
                    <span className="mt-1 block text-xs text-muted">
                      {stat.metric}
                    </span>
                  </div>
                  <span className="font-display text-2xl font-semibold tracking-tight text-vermilion sm:text-3xl">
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
