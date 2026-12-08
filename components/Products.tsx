import { FiArrowUpRight, FiLayers } from "react-icons/fi";
import { PRODUCTS_DATA } from "@/lib/portfolio";

export default function Products() {
  return (
    <section id="products" className="border-b border-hairline bg-bg">
      <div className="mx-auto max-w-[1280px] px-5 py-24 sm:px-8 md:py-32 lg:px-12">
        <div className="mb-10 flex flex-col gap-5 sm:mb-14 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.16em] text-vermilion">
              01 / My products
            </p>
            <h2 className="font-display text-4xl font-semibold tracking-[-0.05em] text-bone sm:text-5xl lg:text-6xl">
              Things I build
              <span className="text-muted"> for people.</span>
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-6 text-muted">
            A closer look at products I&apos;ve designed and shipped.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {PRODUCTS_DATA.map((product, index) => (
            <article
              key={product.id}
              className={`group relative grid min-h-[360px] overflow-hidden rounded-[28px] border border-hairline bg-elevated p-7 transition-colors duration-300 hover:border-hairline-hover sm:p-9 md:grid-cols-[1.15fr_0.85fr] md:gap-8 ${
                PRODUCTS_DATA.length === 1 ? "md:col-span-2" : ""
              }`}
            >
              <div
                className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-vermilion/[0.07] blur-3xl transition-opacity duration-300 group-hover:bg-vermilion/[0.12]"
                aria-hidden="true"
              />
              <div className="relative flex flex-col justify-center py-2 md:py-4">
                <div className="flex items-center justify-between">
                  <span className="rounded-full border border-hairline px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                    Product {String(index + 1).padStart(2, "0")}
                  </span>
                  <FiLayers
                    className="h-5 w-5 text-vermilion"
                    aria-hidden="true"
                  />
                </div>

                <h3 className="font-display text-3xl font-semibold tracking-[-0.04em] text-bone sm:text-4xl">
                  {product.title}
                </h3>
                <p className="mt-4 max-w-xl text-sm leading-6 text-muted sm:text-base sm:leading-7">
                  {product.desc}
                </p>

                <div className="mt-6 flex flex-wrap gap-2">
                  {product.stack.map((technology) => (
                    <span
                      key={technology}
                      className="rounded-full border border-hairline bg-bg/60 px-3 py-1.5 text-xs text-muted"
                    >
                      {technology}
                    </span>
                  ))}
                </div>

                <a
                  href={product.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-vermilion transition-colors hover:text-bone"
                >
                  Visit product
                  <FiArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>

              <div className="relative hidden min-h-[250px] items-center justify-center md:flex">
                <div
                  className="absolute h-56 w-56 rounded-full bg-vermilion/[0.06] blur-2xl"
                  aria-hidden="true"
                />
                <div
                  className="relative flex h-52 w-52 items-center justify-center rounded-full border border-vermilion/20 bg-bg/50"
                  aria-hidden="true"
                >
                  <div className="absolute inset-5 rotate-45 rounded-[32%] border border-vermilion/30" />
                  <div className="absolute inset-12 -rotate-12 rounded-[30%] border border-hairline" />
                  <span className="font-display text-6xl font-semibold tracking-[-0.08em] text-vermilion/80">
                    {product.title
                      .split(" ")
                      .map((word) => word.slice(0, 1))
                      .join("")}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
