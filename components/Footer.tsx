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
      <div className="mx-auto max-w-[1280px] px-5 pb-28 pt-24 sm:px-8 md:pb-16 md:pt-32 lg:px-12">
        <div className="border-b border-hairline pb-16">
          <div>
            <p className="mb-5 font-mono text-[11px] uppercase tracking-[0.16em] text-vermilion">
              04 / Get in touch
            </p>
            <h2 className="font-display text-[clamp(3rem,7vw,6.5rem)] font-semibold leading-[0.95] tracking-[-0.06em] text-bone">
              Let&apos;s build
              <br />
              <span className="text-muted">something useful.</span>
            </h2>
            <p className="mt-6 max-w-xl text-sm leading-7 text-muted sm:text-base">
              {PORTFOLIO_PROFILE.contactBio}
            </p>
          </div>
        </div>

        {/* Direct Links: GitHub, LinkedIn, and Résumé (no fake email) */}
        <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {SOCIAL_LINKS.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between rounded-2xl border border-hairline bg-elevated/50 px-5 py-5 transition-colors duration-200 hover:border-hairline-hover hover:bg-elevated"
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
            className="group flex items-center justify-between rounded-2xl border border-hairline bg-elevated/50 px-5 py-5 transition-colors duration-200 hover:border-hairline-hover hover:bg-elevated"
          >
            <div>
              <span className="block font-mono text-[11px] tracking-[0.12em] uppercase text-bone group-hover:text-vermilion transition-colors duration-150">
                Résumé
              </span>
              <span className="block font-mono text-[10px] text-muted mt-0.5">
                {PORTFOLIO_PROFILE.resumePending ? "[PENDING]" : "PDF"}
              </span>
            </div>
            <FiFileText
              className="w-4 h-4 text-muted group-hover:text-vermilion transition-colors duration-150"
              aria-hidden="true"
            />
          </a>
        </div>

        {/* Bottom Metadata Row */}
        <div className="mt-16 flex flex-col items-start justify-between gap-2 border-t border-hairline pt-6 sm:flex-row sm:items-center">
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
