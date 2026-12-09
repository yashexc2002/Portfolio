import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import TopNav from "@/components/TopNav";
import StaticFabricBackdrop from "@/components/background/StaticFabricBackdrop";
import SkylineSvg from "@/components/SkylineSvg";
import DetailHeroDrop from "@/components/DetailHeroDrop";
import Specs from "@/components/Specs";
import { PORTFOLIO_PROFILE } from "@/lib/portfolio";

export const metadata: Metadata = {
  title: "About",
  description:
    "Background, capabilities, education, and problem-solving stats for Yash Oberoi.",
};

export default function AboutPage() {
  return (
    <div className="relative min-h-dvh flex flex-col justify-between overflow-x-clip">
      <StaticFabricBackdrop />
      <TopNav />

      <main className="relative z-10 mx-auto w-full max-w-[1160px] flex-1 px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <DetailHeroDrop>
          <section className="swatch-panel p-6 sm:p-9 flex flex-col sm:flex-row items-start sm:items-center gap-6 sm:gap-8">
            <div className="w-28 sm:w-36 shrink-0 rounded-[6px] border border-[rgba(var(--accent-rgb),0.45)] bg-raised/80 shadow-[0_0_40px_rgba(var(--accent-rgb),0.14),0_18px_40px_rgba(2,2,3,0.72),inset_0_1px_0_rgba(var(--accent-rgb),0.3)]">
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[5px]">
                <Image
                  src={PORTFOLIO_PROFILE.profileImage}
                  alt={PORTFOLIO_PROFILE.name}
                  fill
                  priority
                  quality={90}
                  sizes="(max-width: 640px) 112px, 144px"
                  className="portrait-mask object-cover object-[50%_52%] saturate-[0.15] contrast-[1.12] brightness-[0.94]"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 right-0 w-7 bg-gradient-to-l from-[rgba(var(--accent-rgb),0.34)] via-[rgba(var(--accent-rgb),0.12)] to-transparent"
                />
              </div>
            </div>

            <div className="min-w-0">
              <h1 className="font-bodoni text-[clamp(36px,5.2vw,60px)] font-semibold leading-[0.98] headline-underglow">
                About {PORTFOLIO_PROFILE.name}
              </h1>
              <p className="mt-3 text-base sm:text-lg font-medium text-white">
                {PORTFOLIO_PROFILE.role}
              </p>
              <p className="mt-2 max-w-[68ch] text-sm sm:text-base leading-relaxed text-white/88">
                {PORTFOLIO_PROFILE.contactBio}
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  href="/projects"
                  className="inline-flex min-h-[44px] items-center justify-center btn-accent-quiet px-5 py-2 text-sm font-medium transition-all duration-150"
                >
                  View projects
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex min-h-[44px] items-center justify-center btn-gloss-quiet px-5 py-2 text-sm font-medium transition-all duration-150"
                >
                  Get in touch
                </Link>
              </div>
            </div>
          </section>
        </DetailHeroDrop>

        <div className="mt-8">
          <Specs />
        </div>

        <div className="mt-8">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center justify-center btn-hairline px-5 py-2.5 text-sm font-medium transition-colors duration-150"
          >
            Back to home
          </Link>
        </div>
      </main>

      <SkylineSvg />
    </div>
  );
}
