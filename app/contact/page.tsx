import type { Metadata } from "next";
import Link from "next/link";
import TopNav from "@/components/TopNav";
import StaticFabricBackdrop from "@/components/background/StaticFabricBackdrop";
import SkylineSvg from "@/components/SkylineSvg";
import DetailHeroDrop from "@/components/DetailHeroDrop";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Connect with Yash Oberoi via GitHub, LinkedIn, LeetCode, CodeChef, or download his resume.",
};

export default function ContactPage() {
  return (
    <div className="relative min-h-dvh flex flex-col justify-between overflow-x-clip">
      <StaticFabricBackdrop />
      <TopNav />

      <main className="relative z-10 mx-auto w-full max-w-[1040px] flex-1 px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <DetailHeroDrop>
          <Footer />
        </DetailHeroDrop>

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
