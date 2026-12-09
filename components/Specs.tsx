import Link from "next/link";
import {
  DSA_STATS,
  EDUCATION_DATA,
  PORTFOLIO_PROFILE,
  SKILLS_DATA,
} from "@/lib/portfolio";

export default function Specs() {
  return (
    <section
      aria-label="Capabilities, education, and algorithmic practice"
      className="grid grid-cols-1 md:grid-cols-3 gap-6"
    >
      {/* Capabilities */}
      <div className="swatch-panel p-6">
        <h2 className="font-bodoni text-2xl font-semibold text-white pb-3 border-b border-white/10">
          Core capabilities
        </h2>
        <ul className="mt-4 flex flex-wrap gap-2 list-none m-0 p-0">
          {SKILLS_DATA.map((skill) => (
            <li
              key={skill}
              className="rounded-full border border-white/15 bg-transparent px-3 py-1 text-sm font-normal text-white/85"
            >
              {skill}
            </li>
          ))}
        </ul>
      </div>

      {/* Education */}
      <div className="swatch-panel p-6">
        <h2 className="font-bodoni text-2xl font-semibold text-white pb-3 border-b border-white/10">
          Education
        </h2>
        <div className="mt-4 space-y-5">
          {EDUCATION_DATA.map((item) => (
            <article
              key={item.degree}
              className="border-l pl-3.5"
              style={{
                borderLeftColor:
                  "color-mix(in srgb, var(--accent) 55%, rgba(242, 242, 239, 0.2))",
              }}
            >
              <span
                className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-medium mb-1.5 ${
                  item.status === "Pursuing"
                    ? "border-white/25 bg-white/10 text-white"
                    : "border-white/15 bg-transparent text-white/75"
                }`}
              >
                {item.status}
              </span>
              <h3 className="text-base font-medium text-white leading-snug">
                {item.degree}
              </h3>
              <p className="mt-1 text-sm text-white/70">{item.institute}</p>
            </article>
          ))}
        </div>
      </div>

      {/* Algorithmic profile */}
      <div className="swatch-panel p-6 flex flex-col justify-between">
        <div>
          <h2 className="font-bodoni text-2xl font-semibold text-white pb-3 border-b border-white/10">
            Algorithmic practice
          </h2>
          <p className="mt-4 max-w-[68ch] text-sm leading-relaxed text-white/88">
            {PORTFOLIO_PROFILE.dsaBio}
          </p>
        </div>

        <div className="mt-6 space-y-2.5">
          {DSA_STATS.map((stat) => (
            <Link
              key={stat.platform}
              href={stat.link}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[48px] items-center justify-between rounded-[6px] border border-white/10 bg-tar/85 px-4 py-2.5 transition-colors duration-150 hover:border-gloss/40 hover:bg-raised"
            >
              <div>
                <span className="block text-sm font-medium text-white">
                  {stat.platform}
                </span>
                <span className="block text-xs text-white/68">
                  {stat.metric}
                </span>
              </div>
              <span className="font-bodoni text-2xl font-semibold text-white">
                {stat.value}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
