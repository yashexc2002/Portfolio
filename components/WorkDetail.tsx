import Link from "next/link";
import TopNav from "@/components/TopNav";
import StaticFabricBackdrop from "@/components/background/StaticFabricBackdrop";
import SkylineSvg from "@/components/SkylineSvg";
import DetailHeroDrop from "@/components/DetailHeroDrop";
import { getWorkHref, type WorkItem } from "@/data/work";

interface WorkDetailProps {
  item: WorkItem;
  nextItem: WorkItem;
}

export default function WorkDetail({ item, nextItem }: WorkDetailProps) {
  const statusLabel = item.status === "live" ? "Live" : "In progress";
  const categoryLabel = item.category === "product" ? "Product" : "Project";

  return (
    <div className="relative min-h-dvh flex flex-col justify-between overflow-x-clip">
      <StaticFabricBackdrop />
      <TopNav />

      <main className="relative z-10 mx-auto w-full max-w-[1040px] flex-1 px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Hero drops in from top */}
        <DetailHeroDrop>
          <section className="swatch-panel p-6 sm:p-9">
            <div className="flex flex-wrap items-center gap-2.5 mb-4">
              <span className="rounded-full border border-white/15 bg-tar/80 px-3 py-1 text-xs font-medium text-white">
                {categoryLabel}
              </span>
              <span
                className={`rounded-full border px-3 py-1 text-xs font-medium ${
                  item.status === "live"
                    ? "border-[rgba(var(--accent-rgb),0.55)] bg-[rgba(var(--accent-rgb),0.18)] text-white"
                    : "border-white/15 bg-tar/70 text-white/80"
                }`}
              >
                {statusLabel}
              </span>
            </div>

            <h1 className="font-bodoni text-[clamp(38px,6vw,68px)] font-semibold leading-[0.98] headline-underglow">
              {item.title}
            </h1>

            <p className="mt-4 max-w-[68ch] text-base sm:text-xl font-normal leading-relaxed text-white/88">
              {item.tagline}
            </p>

            {(item.liveUrl || item.repoUrl) && (
              <div className="mt-6 flex flex-wrap gap-3">
                {item.liveUrl && (
                  <a
                    href={item.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center justify-center btn-accent-quiet px-5 py-2.5 text-sm font-medium transition-all duration-150"
                  >
                    Open live site
                  </a>
                )}
                {item.repoUrl && (
                  <a
                    href={item.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center justify-center btn-gloss-quiet px-5 py-2.5 text-sm font-medium transition-all duration-150"
                  >
                    View code on GitHub
                  </a>
                )}
              </div>
            )}
          </section>
        </DetailHeroDrop>

        {/* What it does: Problem and solution */}
        <section className="mt-7 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="swatch-panel p-6">
            <h2 className="font-bodoni text-2xl font-semibold text-white">
              What it does
            </h2>
            <p className="mt-3 max-w-[68ch] text-sm sm:text-base leading-relaxed text-white/88">
              {item.summary}
            </p>
          </div>

          <div className="swatch-panel p-6">
            <h2 className="font-bodoni text-2xl font-semibold text-white">
              Problem it solves
            </h2>
            <p className="mt-3 max-w-[68ch] text-sm sm:text-base leading-relaxed text-white/88">
              {item.problem}
            </p>
          </div>
        </section>

        {/* Features and Tech Stack */}
        <section className="mt-6 grid grid-cols-1 md:grid-cols-[1.3fr_0.9fr] gap-6">
          <div className="swatch-panel p-6">
            <h2 className="font-bodoni text-2xl font-semibold text-white">
              Key features
            </h2>
            <ul className="mt-4 space-y-2.5 list-none m-0 p-0 max-w-[68ch]">
              {item.features.map((feature) => (
                <li
                  key={feature}
                  className="flex items-start gap-3 text-sm sm:text-base leading-relaxed text-white/88"
                >
                  <span
                    aria-hidden="true"
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full"
                    style={{ backgroundColor: "var(--accent)" }}
                  />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="swatch-panel p-6">
            <h2 className="font-bodoni text-2xl font-semibold text-white">
              Tech stack
            </h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {item.tech.map((techName) => (
                <span
                  key={techName}
                  className="rounded-full border border-white/15 bg-transparent px-3 py-1 text-xs sm:text-sm font-normal text-white/85"
                >
                  {techName}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Bottom navigation */}
        <nav
          aria-label="Work item navigation"
          className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6"
        >
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center justify-center btn-hairline px-5 py-2.5 text-sm font-medium transition-colors duration-150"
          >
            Back to home
          </Link>

          <div className="flex flex-col items-end gap-1">
            <span className="text-xs font-normal text-white/68">
              Up next: {nextItem.title}
            </span>
            <Link
              href={getWorkHref(nextItem)}
              prefetch={true}
              className="inline-flex min-h-[44px] touch-manipulation items-center justify-center btn-accent-quiet px-5 py-2.5 text-sm font-medium transition-all duration-150"
            >
              Next project
            </Link>
          </div>
        </nav>
      </main>

      <SkylineSvg />
    </div>
  );
}
