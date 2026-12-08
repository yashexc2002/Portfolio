"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
} from "framer-motion";
import { FiArrowUpRight } from "react-icons/fi";
import { PROJECTS_DATA, type ProjectItem } from "@/lib/portfolio";

interface ProjectPanelProps {
  project: ProjectItem;
  index: number;
  isActive: boolean;
  reduceMotion: boolean | null;
}

function ProjectPanel({
  project,
  index,
  isActive,
  reduceMotion,
}: ProjectPanelProps) {
  const tiltCardRef = useRef<HTMLDivElement>(null);

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (reduceMotion || event.pointerType !== "mouse" || !tiltCardRef.current) {
      return;
    }

    const rect = tiltCardRef.current.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    tiltCardRef.current.style.transform = `perspective(1200px) rotateX(${(-y * 1.5).toFixed(2)}deg) rotateY(${(x * 1.5).toFixed(2)}deg)`;
  };

  const handlePointerLeave = () => {
    if (tiltCardRef.current) {
      tiltCardRef.current.style.transform =
        "perspective(1200px) rotateX(0deg) rotateY(0deg)";
    }
  };

  return (
    <article
      data-project-id={project.id}
      className="py-3 sm:py-4"
    >
      <div
        ref={tiltCardRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className={`perspective-panel relative overflow-hidden rounded-[24px] border p-6 transition-[transform,border-color,background-color] duration-200 sm:p-8 lg:p-9 ${
          isActive
            ? "border-hairline-hover bg-elevated"
            : "border-hairline bg-elevated/50 hover:border-hairline-hover"
        }`}
      >
        <span
          className="pointer-events-none absolute -right-2 -top-8 select-none font-display text-[120px] font-semibold leading-none text-bone/[0.035] sm:text-[160px]"
          aria-hidden="true"
        >
          {String(index + 1).padStart(2, "0")}
        </span>

        <div className="relative z-10 flex items-center justify-between gap-3">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
            Project {String(index + 1).padStart(2, "0")}
          </span>
          <span className="font-mono text-[10px] text-muted">
            {String(project.stack.length).padStart(2, "0")} technologies
          </span>
        </div>

        <h3 className="relative z-10 mt-9 font-display text-2xl font-semibold tracking-[-0.035em] text-bone sm:text-3xl">
          {project.title}
        </h3>
        <p className="relative z-10 mt-3 max-w-xl text-sm leading-6 text-muted sm:text-base sm:leading-7">
          {project.desc}
        </p>

        <div className="relative z-10 mt-7 flex flex-wrap gap-2">
          {project.stack.map((technology) => (
            <span
              key={technology}
              className="rounded-full border border-hairline bg-bg/60 px-3 py-1.5 text-xs text-muted"
            >
              {technology}
            </span>
          ))}
        </div>

        <div className="relative z-10 mt-7 flex items-center justify-between border-t border-hairline pt-5">
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
            Selected build
          </span>
          <Link
            href={project.link}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-2 text-sm font-medium text-vermilion transition-colors hover:text-bone"
          >
            View project
            <FiArrowUpRight
              className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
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

    const cards = section.querySelectorAll<HTMLElement>("[data-project-id]");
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

    cards.forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  }, []);

  const activeIndex = PROJECTS_DATA.findIndex(
    (project) => project.id === activeId,
  );
  const activeProject = PROJECTS_DATA[activeIndex] ?? PROJECTS_DATA[0];

  return (
    <section
      id="projects"
      ref={sectionRef}
      className="border-b border-hairline bg-[#0d100e]"
    >
      <div className="mx-auto max-w-[1280px] px-5 py-24 sm:px-8 md:py-32 lg:px-12">
        <div className="mb-10 flex flex-col gap-5 sm:mb-14 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.16em] text-vermilion">
              02 / Projects
            </p>
            <h2 className="font-display text-4xl font-semibold tracking-[-0.05em] text-bone sm:text-5xl lg:text-6xl">
              More of what
              <span className="text-muted"> I&apos;ve built.</span>
            </h2>
          </div>
          <p className="text-sm text-muted">
            {String(PROJECTS_DATA.length).padStart(2, "0")} selected projects
          </p>
        </div>

        <div className="lg:grid lg:grid-cols-[230px_1fr] lg:gap-10 xl:gap-16">
          <aside className="hidden lg:block">
            <div className="sticky top-28 rounded-2xl border border-hairline bg-bg/70 p-5">
              <div className="mb-6">
                <span className="mb-3 block font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                  Project index
                </span>
                <div className="flex items-baseline gap-2">
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={activeProject.id}
                      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
                      transition={{ duration: 0.2, ease: "easeOut" }}
                      className="font-display text-5xl font-semibold leading-none text-vermilion"
                    >
                      {String(activeIndex + 1).padStart(2, "0")}
                    </motion.span>
                  </AnimatePresence>
                  <span className="font-mono text-xs text-muted">
                    / {String(PROJECTS_DATA.length).padStart(2, "0")}
                  </span>
                </div>
                <p className="mt-2 truncate text-sm text-bone">
                  {activeProject.title}
                </p>
              </div>

              <div className="relative mb-6 h-px overflow-hidden bg-hairline">
                <motion.div
                  style={reduceMotion ? undefined : { scaleX: scrollYProgress }}
                  className="absolute inset-0 origin-left bg-vermilion"
                />
              </div>

              <ul className="m-0 list-none space-y-1 p-0">
                {PROJECTS_DATA.map((project, index) => {
                  const current = project.id === activeId;
                  return (
                    <li key={project.id}>
                      <button
                        type="button"
                        onClick={() => {
                          const target = sectionRef.current?.querySelector(
                            `[data-project-id="${project.id}"]`,
                          );
                          target?.scrollIntoView({
                            behavior: "smooth",
                            block: "center",
                          });
                        }}
                        className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${
                          current
                            ? "bg-surface text-bone"
                            : "bg-transparent text-muted hover:bg-surface/60 hover:text-bone"
                        }`}
                      >
                        <span className="flex items-center gap-3">
                          <span className="font-mono text-[10px] text-vermilion">
                            {String(index + 1).padStart(2, "0")}
                          </span>
                          <span>{project.title}</span>
                        </span>
                        {current && (
                          <span
                            className="h-1.5 w-1.5 rounded-full bg-vermilion"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </aside>

          <div className="min-w-0">
            {PROJECTS_DATA.map((project, index) => (
              <ProjectPanel
                key={project.id}
                project={project}
                index={index}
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
