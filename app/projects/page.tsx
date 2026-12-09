import type { Metadata } from "next";
import Link from "next/link";
import TopNav from "@/components/TopNav";
import StaticFabricBackdrop from "@/components/background/StaticFabricBackdrop";
import SkylineSvg from "@/components/SkylineSvg";
import DetailHeroDrop from "@/components/DetailHeroDrop";
import HangingCard from "@/components/HangingCard";
import { getProducts, getProjects } from "@/data/work";

export const metadata: Metadata = {
  title: "Projects",
  description: "All web development projects built by Yash Oberoi.",
};

export default function ProjectsPage() {
  const projects = getProjects();
  const products = getProducts();

  return (
    <div className="relative min-h-dvh flex flex-col justify-between overflow-x-clip">
      <StaticFabricBackdrop />
      <TopNav />

      <main className="relative z-10 mx-auto w-full max-w-[1160px] flex-1 px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <DetailHeroDrop>
          <div className="swatch-panel p-6 sm:p-8">
            <h1 className="font-bodoni text-[clamp(38px,5.5vw,64px)] font-semibold leading-[0.98] headline-underglow">
              Projects
            </h1>
            <p className="mt-3 max-w-[68ch] text-sm sm:text-base leading-relaxed text-white/88">
              Web applications, computer-vision experiments, and full-stack builds. Select any card to read what it solves and see the stack.
            </p>
          </div>
        </DetailHeroDrop>

        <section aria-label="All projects" className="mt-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project) => (
              <HangingCard
                key={project.slug}
                item={project}
                showEyelet={false}
                swayEnabled={false}
                className="w-full"
              />
            ))}
          </div>
        </section>

        {products.length > 0 && (
          <section aria-label="Products" className="mt-10 pt-8 border-t border-white/10">
            <h2 className="font-bodoni text-2xl font-semibold text-white mb-5">
              Products
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((product) => (
                <HangingCard
                  key={product.slug}
                  item={product}
                  showEyelet={false}
                  swayEnabled={false}
                  className="w-full"
                />
              ))}
            </div>
          </section>
        )}

        <div className="mt-10">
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
