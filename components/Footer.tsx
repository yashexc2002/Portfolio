"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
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
    <section className="swatch-panel p-6 sm:p-9">
      <h2 className="font-bodoni text-[clamp(32px,4.8vw,52px)] font-semibold leading-[1.02] headline-underglow">
        Let&apos;s build something useful
      </h2>

      <p className="mt-4 max-w-[68ch] text-sm sm:text-base leading-relaxed text-white/88">
        {PORTFOLIO_PROFILE.contactBio}
      </p>

      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {SOCIAL_LINKS.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-[56px] flex-col justify-center rounded-[6px] border border-white/10 bg-tar/85 px-4 py-3 transition-colors duration-150 hover:border-gloss/40 hover:bg-raised"
          >
            <span className="text-sm font-medium text-white">{item.label}</span>
            <span className="text-xs text-white/68 truncate">/{item.handle}</span>
          </Link>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 pt-5 border-t border-white/10">
        <a
          href={PORTFOLIO_PROFILE.resumeLink}
          download
          title={
            PORTFOLIO_PROFILE.resumePending
              ? "Place your resume PDF at public/resume.pdf"
              : "Download resume PDF"
          }
          className="inline-flex min-h-[44px] items-center justify-center btn-accent-quiet px-5 py-2.5 text-sm font-medium transition-all duration-150"
        >
          {PORTFOLIO_PROFILE.resumePending
            ? "Resume (PDF pending)"
            : "Download resume"}
        </a>

        <p className="text-xs font-normal text-white/68">
          {year} {PORTFOLIO_PROFILE.name} — {PORTFOLIO_PROFILE.role}
        </p>
      </div>
    </section>
  );
}
