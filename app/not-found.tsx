import Link from "next/link";
import TopNav from "@/components/TopNav";
import StaticFabricBackdrop from "@/components/background/StaticFabricBackdrop";
import SkylineSvg from "@/components/SkylineSvg";

export default function NotFound() {
  return (
    <div className="relative min-h-dvh flex flex-col justify-between overflow-x-clip">
      <StaticFabricBackdrop />
      <TopNav />

      <main className="relative z-10 mx-auto flex w-full max-w-[760px] flex-1 items-center justify-center px-4 sm:px-6 py-12">
        <section className="w-full swatch-panel p-7 sm:p-10">
          <span className="inline-block rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-white">
            404
          </span>
          <h1 className="mt-4 font-bodoni text-[clamp(38px,6.5vw,68px)] font-semibold leading-[0.98] headline-underglow">
            Page not found
          </h1>
          <p className="mt-4 max-w-[68ch] text-sm sm:text-base leading-relaxed text-white/88">
            That web line missed the rooftop. The product, project, or page you requested does not exist.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center justify-center btn-accent-quiet px-5 py-2.5 text-sm font-medium transition-all duration-150"
            >
              Back to home
            </Link>
            <Link
              href="/projects"
              className="inline-flex min-h-[44px] items-center justify-center btn-gloss-quiet px-5 py-2.5 text-sm font-medium transition-all duration-150"
            >
              Browse projects
            </Link>
          </div>
        </section>
      </main>

      <SkylineSvg />
    </div>
  );
}
