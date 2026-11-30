"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { FiArrowUpRight } from "react-icons/fi";
import { PROJECTS_DATA, type ProjectItem } from "@/lib/portfolio";

interface ProjectPanelProps {
  project: ProjectItem;
  isActive: boolean;
  reduceMotion: boolean | null;
}

function ProjectPanel({ project, isActive, reduceMotion }: ProjectPanelProps) {
  const containerRef = useRef<HTMLElement>(null);
  const tiltCardRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  // Subtle multi-layer scroll parallax (GPU transform + opacity only)
  const numeralY = useTransform(scrollYProgress, [0, 1], [32, -32]);
  const cardY = useTransform(scrollYProgress, [0, 1], [18, -18]);
  const cardOpacity = useTransform(scrollYProgress, [0, 0.2, 0.85, 1], [0.55, 1, 1, 0.72]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduceMotion || e.pointerType !== "mouse" || !tiltCardRef.current) return;
    const rect = tiltCardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    const rotateY = x * 5.5;
    const rotateX = -y * 4.5;
    tiltCardRef.current.style.transform = `perspective(1200px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
  };

  const handlePointerLeave = () => {
    if (!tiltCardRef.current) return;
    tiltCardRef.current.style.transform = "perspective(1200px) rotateX(0deg) rotateY(0deg)";
  };

  return (
    <article
      ref={containerRef}
      data-project-id={project.id}
      className="py-6 lg:py-8"
    >
      <motion.div
        style={
          reduceMotion
            ? undefined
            : { y: cardY, opacity: cardOpacity }
        }
      >
        <div
          ref={tiltCardRef}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          className={`perspective-panel relative overflow-hidden border p-6 sm:p-8 lg:p-10 transition-[border-color,background-color] duration-300 ${
            isActive
              ? "border-hairline-hover bg-elevated/90"
              : "border-hairline bg-elevated/45 hover:border-hairline-hover"
          }`}
          style={{
            transition: "transform 220ms cubic-bezier(0.22, 1, 0.36, 1), border-color 250ms ease, background-color 250ms ease",
          }}
        >
          {/* Architectural top vermilion hairline on active */}
          <div
            className={`absolute top-0 left-0 h-[2px] bg-vermilion transition-all duration-500 ${
              isActive ? "w-20" : "w-0"
            }`}
            aria-hidden="true"
          />

          {/* Parallax oversized index numeral */}
          <motion.span
            style={reduceMotion ? undefined : { y: numeralY }}
            className="pointer-events-none select-none absolute -top-2 right-4 sm:right-8 font-display text-[84px] sm:text-[112px] lg:text-[136px] font-extrabold text-bone/[0.04] leading-none"
            aria-hidden="true"
          >
            {project.id}
          </motion.span>

          {/* Metadata Header */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 mb-6">
            <span className="font-mono text-[10px] tracking-[0.14em] uppercase text-vermilion">
              {`${project.id} // ~/projects/${project.slug}`}
            </span>
            <span className="font-mono text-[10px] tracking-[0.12em] text-muted">
              {project.stack.length.toString().padStart(2, "0")} MODULES
            </span>
          </div>

          {/* Title & Description */}
          <h3 className="relative z-10 font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-bone tracking-tight mb-4">
            {project.title}
          </h3>

          <p className="relative z-10 text-muted text-sm sm:text-base leading-relaxed max-w-xl mb-8">
            {project.desc}
          </p>

          {/* Bottom Row: Stack Pills + Live Link */}
          <div className="relative z-10 pt-6 border-t border-hairline flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="flex flex-wrap gap-2">
              {project.stack.map((tech) => (
                <span
                  key={tech}
                  className="font-mono text-[10px] px-2.5 py-1 border border-hairline bg-bg/60 text-bone/75 tracking-wider uppercase"
                >
                  {tech}
                </span>
              ))}
            </div>

            <Link
              href={project.link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.12em] uppercase text-vermilion hover:text-bone transition-colors shrink-0 group"
            >
              <span>View Live</span>
              <FiArrowUpRight
                className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>
      </motion.div>
    </article>
  );
}

export default function Projects() {
  const [activeId, setActiveId] = useState(PROJECTS_DATA[0].id);
  const sectionRef = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start center", "end center"],
  });

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const articles = section.querySelectorAll<HTMLElement>("[data-project-id]");
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute("data-project-id");
            if (id) setActiveId(id);
          }
        }
      },
      { rootMargin: "-38% 0px -42% 0px" },
    );

    articles.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const activeProject =
    PROJECTS_DATA.find((p) => p.id === activeId) ?? PROJECTS_DATA[0];

  return (
    <section
      id="work"
      ref={sectionRef}
      className="border-b border-hairline"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-12 py-[clamp(72px,9vw,132px)]">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12 lg:mb-16">
          <div>
            <p className="font-mono text-[11px] text-vermilion tracking-[0.14em] uppercase mb-3 flex items-center gap-3">
              <span className="inline-block w-8 h-px bg-vermilion" aria-hidden="true" />
              01 — Selected Work
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-bone">
              Curated Builds
            </h2>
          </div>
          <p className="font-mono text-[10px] tracking-[0.14em] uppercase text-muted">
            05 PROJECTS // PRODUCTION &amp; EXPERIMENTAL
          </p>
        </div>

        {/* Desktop Split-View (Sticky Left Index + Scroll Showcase) / Mobile Vertical Stack */}
        <div className="lg:grid lg:grid-cols-[300px_1fr] lg:gap-14 xl:gap-20">
          {/* ── Sticky Left Panel (Desktop >= lg) ── */}
          <aside className="hidden lg:block">
            <div className="sticky top-28 border-t border-hairline pt-6">
              {/* Crossfading Active Numeral Readout */}
              <div className="mb-8">
                <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-muted block mb-2">
                  Active Entry
                </span>
                <div className="flex items-baseline gap-2 h-14 overflow-hidden">
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={activeProject.id}
                      initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reduceMotion ? undefined : { opacity: 0, y: -12 }}
                      transition={{ duration: 0.22, ease: "easeOut" }}
                      className="font-display text-5xl font-extrabold text-vermilion leading-none"
                    >
                      {activeProject.id}
                    </motion.span>
                  </AnimatePresence>
                  <span className="font-mono text-xs text-muted">
                    / {String(PROJECTS_DATA.length).padStart(2, "0")}
                  </span>
                </div>
                <p className="font-mono text-[11px] text-bone/80 mt-2 truncate">
                  {activeProject.title}
                </p>
              </div>

              {/* Scroll Progress Track */}
              <div className="w-full h-px bg-hairline relative mb-8 overflow-hidden">
                <motion.div
                  style={reduceMotion ? undefined : { scaleX: scrollYProgress }}
                  className="absolute inset-0 bg-vermilion origin-left"
                />
              </div>

              {/* Interactive Project Index */}
              <ul className="space-y-1.5 list-none m-0 p-0">
                {PROJECTS_DATA.map((p) => {
                  const current = p.id === activeId;
                  return (
                    <li key={p.id}>
                      <button
                        type="button"
                        onClick={() => {
                          const target = sectionRef.current?.querySelector(
                            `[data-project-id="${p.id}"]`,
                          );
                          target?.scrollIntoView({
                            behavior: "smooth",
                            block: "center",
                          });
                        }}
                        className={`w-full flex items-center justify-between py-2.5 px-3 text-left font-mono text-xs border-l-2 bg-transparent cursor-pointer transition-all duration-200 ${
                          current
                            ? "border-vermilion text-bone bg-elevated/70"
                            : "border-transparent text-muted/60 hover:text-bone hover:border-hairline-hover"
                        }`}
                      >
                        <span className="flex items-center gap-3">
                          <span
                            className={
                              current ? "text-vermilion" : "text-muted/40"
                            }
                          >
                            {p.id}
                          </span>
                          <span>{p.title}</span>
                        </span>
                        <span
                          className={`text-[10px] transition-opacity ${
                            current ? "opacity-100 text-vermilion" : "opacity-0"
                          }`}
                        >
                          ●
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </aside>

          {/* ── Right Column / Mobile Vertical Stack ── */}
          <div className="min-w-0">
            {PROJECTS_DATA.map((project) => (
              <ProjectPanel
                key={project.id}
                project={project}
                isActive={project.id === activeId}
                reduceMotion={reduceMotion}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
