"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { FiArrowUpRight, FiFileText } from "react-icons/fi";
import { PORTFOLIO_PROFILE, SOCIAL_LINKS } from "@/lib/portfolio";

const emptySubscribe = () => () => {};
const getYearSnapshot = () => new Date().getFullYear();
const getYearServerSnapshot = () => 2026;

export default function Footer() {
  const year = useSyncExternalStore(
    emptySubscribe,
    getYearSnapshot,
    getYearServerSnapshot,
  );

  return (
    <footer id="contact" className="bg-bg">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-12 pt-[clamp(72px,9vw,132px)] pb-28 md:pb-14">
        {/* Section Eyebrow */}
        <p className="font-mono text-[11px] text-vermilion tracking-[0.14em] uppercase mb-10 flex items-center gap-3">
          <span className="inline-block w-8 h-px bg-vermilion" aria-hidden="true" />
          03 — Connect
        </p>

        {/* Bold Typographic CTA */}
        <h2 className="font-display text-[clamp(28px,6.8vw,84px)] font-extrabold text-bone leading-[0.94] tracking-[-0.03em] uppercase mb-6">
          Let&apos;s build
          <br />
          <span className="text-muted">something great.</span>
        </h2>

        {/* Vermilion Accent Rule */}
        <div className="w-16 h-[2px] bg-vermilion mb-8" aria-hidden="true" />

        <p className="text-muted text-sm sm:text-base leading-relaxed max-w-xl mb-12 font-body">
          {PORTFOLIO_PROFILE.contactBio}
        </p>

        {/* Direct Links: GitHub, LinkedIn, and Résumé (no fake email) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-3xl">
          {SOCIAL_LINKS.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between px-5 py-4 border border-hairline bg-elevated/40 hover:border-vermilion hover:bg-surface/70 transition-colors"
            >
              <div>
                <span className="block font-mono text-[11px] tracking-[0.12em] uppercase text-bone group-hover:text-vermilion transition-colors">
                  {item.label}
                </span>
                <span className="block font-mono text-[10px] text-muted mt-0.5 truncate max-w-[160px]">
                  /{item.handle}
                </span>
              </div>
              <FiArrowUpRight
                className="w-4 h-4 text-muted group-hover:text-vermilion transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </Link>
          ))}

          <a
            href={PORTFOLIO_PROFILE.resumeLink}
            download
            aria-disabled={PORTFOLIO_PROFILE.resumePending}
            title="Resume file pending"
            className="group flex items-center justify-between px-5 py-4 border border-vermilion/70 bg-vermilion-dim hover:bg-vermilion hover:text-bg transition-colors"
          >
            <div>
              <span className="block font-mono text-[11px] tracking-[0.12em] uppercase text-vermilion group-hover:text-bg transition-colors">
                Résumé
              </span>
              <span className="block font-mono text-[10px] text-bone/70 group-hover:text-bg/80 mt-0.5">
                {PORTFOLIO_PROFILE.resumePending ? "[PENDING]" : "PDF"}
              </span>
            </div>
            <FiFileText
              className="w-4 h-4 text-vermilion group-hover:text-bg transition-colors"
              aria-hidden="true"
            />
          </a>
        </div>

        {/* Bottom Metadata Row */}
        <div className="mt-20 pt-6 border-t border-hairline flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <span className="font-mono text-[10px] tracking-[0.1em] uppercase text-muted/60">
            © {year} {PORTFOLIO_PROFILE.name}
          </span>
          <span className="font-mono text-[10px] tracking-[0.1em] uppercase text-muted/60">
            {PORTFOLIO_PROFILE.meta}
          </span>
        </div>
      </div>
    </footer>
  );
}
