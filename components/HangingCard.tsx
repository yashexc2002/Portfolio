"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import CardPatternCover from "@/components/CardPatternCover";
import { getWorkHref, type WorkItem } from "@/data/work";
import { webAudio } from "@/lib/webAudio";

gsap.registerPlugin(useGSAP);

interface HangingCardProps {
  item?: WorkItem;
  allProjectsCount?: number;
  className?: string;
  compactRow?: boolean;
  showEyelet?: boolean;
  swayEnabled?: boolean;
  onBeforeYank?: () => void;
  onRegisterCardSurface?: (el: HTMLElement | null, slug: string) => void;
  onRegisterLean?: (
    el: HTMLDivElement | null,
    slug: string,
    impulseFn?: (velocityDegPerSec: number) => void,
  ) => void;
  onDragThreadState?: (slug: string, active: boolean) => void;
}

function hashSlug(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const DRAG_THRESHOLD_PX = 8;
const SPRING_STIFFNESS = 16;
const SPRING_DAMPING = 2.6;

export default function HangingCard({
  item,
  allProjectsCount,
  className = "",
  compactRow = false,
  showEyelet = true,
  swayEnabled = true,
  onBeforeYank,
  onRegisterCardSurface,
  onRegisterLean,
  onDragThreadState,
}: HangingCardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const pivotRef = useRef<HTMLDivElement>(null);
  const leanRef = useRef<HTMLDivElement>(null);
  const surfaceRef = useRef<HTMLAnchorElement>(null);
  const webShotRef = useRef<HTMLDivElement>(null);

  const isYankingRef = useRef(false);
  const isHoveredRef = useRef(false);
  const [swayPaused, setSwayPaused] = useState(false);
  const [cardActive, setCardActive] = useState(false);

  // Drag & spring integrator state
  const dragStateRef = useRef({
    capturing: false,
    pointerId: -1,
    pointerType: "mouse",
    startX: 0,
    startY: 0,
    anchorY: 0,
    didDrag: false,
    samples: [] as { x: number; t: number }[],
  });
  const suppressClickRef = useRef(false);
  const angleRef = useRef(0);
  const velocityRef = useRef(0);
  const springRafRef = useRef(0);

  const href = item ? getWorkHref(item) : "/projects";
  const slug = item ? item.slug : "all-projects";
  const title = item ? item.title : "All projects";
  const tagline = item
    ? item.tagline
    : `Browse all ${allProjectsCount ?? 4} projects in a grid`;
  const chips = item
    ? item.tech.slice(0, 3)
    : [`${allProjectsCount ?? 4} builds`, "Full archive"];

  const swayStyle = useMemo(() => {
    const h = hashSlug(slug);
    const dir = h % 2 === 0 ? 1 : -1;
    const dur = 5.2 + (h % 180) / 100;
    const delay = -((h % 350) / 100);
    return {
      transformOrigin: "top center",
      touchAction: swayEnabled ? "none" : "manipulation",
      WebkitTouchCallout: swayEnabled ? "none" : undefined,
      "--sway-dir": String(dir),
      "--sway-dur": `${dur.toFixed(2)}s`,
      "--sway-delay": `${delay.toFixed(2)}s`,
    } as React.CSSProperties;
  }, [slug, swayEnabled]);

  const stopSpring = useCallback(() => {
    if (springRafRef.current) {
      window.cancelAnimationFrame(springRafRef.current);
      springRafRef.current = 0;
    }
  }, []);

  const startSpring = useCallback(
    (initialVelocity: number) => {
      stopSpring();
      const el = leanRef.current;
      if (!el) return;

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        angleRef.current = 0;
        velocityRef.current = 0;
        gsap.set(el, { rotation: 0 });
        if (!isHoveredRef.current) setSwayPaused(false);
        return;
      }

      velocityRef.current = initialVelocity;
      let lastT = performance.now();

      const step = (now: number) => {
        const dt = Math.min(0.032, Math.max(0.004, (now - lastT) / 1000));
        lastT = now;

        // Sub-step semi-implicit Euler for smooth underdamped settling (~2s, 2-3 swings)
        const subSteps = 2;
        const h = dt / subSteps;
        for (let i = 0; i < subSteps; i++) {
          const acc =
            -SPRING_STIFFNESS * angleRef.current -
            SPRING_DAMPING * velocityRef.current;
          velocityRef.current += acc * h;
          angleRef.current += velocityRef.current * h;
        }

        gsap.set(el, { rotation: angleRef.current });

        if (
          Math.abs(angleRef.current) < 0.08 &&
          Math.abs(velocityRef.current) < 0.35
        ) {
          angleRef.current = 0;
          velocityRef.current = 0;
          gsap.set(el, { rotation: 0 });
          springRafRef.current = 0;
          if (!isHoveredRef.current) setSwayPaused(false);
          return;
        }

        springRafRef.current = window.requestAnimationFrame(step);
      };

      springRafRef.current = window.requestAnimationFrame(step);
    },
    [stopSpring],
  );

  // External shake impulse callback passed to parent
  const triggerExternalImpulse = useCallback(
    (velocityDegPerSec: number) => {
      if (!swayEnabled || isYankingRef.current) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      setSwayPaused(true);
      startSpring(velocityRef.current + velocityDegPerSec);
    },
    [startSpring, swayEnabled],
  );

  useEffect(() => {
    return () => stopSpring();
  }, [stopSpring]);

  useEffect(() => {
    if (pathname !== "/") return;

    isYankingRef.current = false;
    if (pivotRef.current) gsap.set(pivotRef.current, { clearProps: "transform" });
    if (webShotRef.current) gsap.set(webShotRef.current, { clearProps: "all" });
  }, [pathname]);

  const { contextSafe } = useGSAP({ scope: pivotRef });

  const triggerWebYank = contextSafe(
    (pivot: HTMLDivElement, webShot: HTMLDivElement) => {
      gsap.killTweensOf(pivot);
      webAudio.playCardThwip();

      const tl = gsap.timeline({
        onComplete: () => {
          router.push(href);
        },
      });

      tl.set(webShot, { opacity: 1, scaleY: 0 })
        .to(webShot, { scaleY: 1, duration: 0.14, ease: "power2.out" })
        .to(pivot, { y: 6, duration: 0.08, ease: "power1.out" }, 0.04)
        .to(
          pivot,
          {
            y: () => -(window.innerHeight + 240),
            rotation: -3,
            duration: 0.3,
            ease: "power3.in",
          },
          0.14,
        );
    },
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLAnchorElement>) => {
    if (!swayEnabled || isYankingRef.current) return;
    e.stopPropagation();
    if (e.button !== 0 && e.pointerType === "mouse") return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    stopSpring();
    setSwayPaused(true);
    webAudio.playUiTap(true);

    if (!reducedMotion && e.pointerType === "touch") {
      navigator.vibrate?.(10);
    }

    const rect = (pivotRef.current ?? e.currentTarget).getBoundingClientRect();
    const ds = dragStateRef.current;
    ds.capturing = true;
    ds.pointerId = e.pointerId;
    ds.pointerType = e.pointerType;
    ds.startX = e.clientX;
    ds.startY = e.clientY;
    ds.anchorY = rect.top - 24;
    ds.didDrag = false;
    ds.samples = [{ x: e.clientX, t: performance.now() }];

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic pointer events without active pointerId.
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLAnchorElement>) => {
    const ds = dragStateRef.current;
    if (!ds.capturing || e.pointerId !== ds.pointerId) return;

    const dist = Math.hypot(e.clientX - ds.startX, e.clientY - ds.startY);
    if (!ds.didDrag && dist > DRAG_THRESHOLD_PX) {
      ds.didDrag = true;
      setCardActive(true);
      onDragThreadState?.(slug, true);
    }

    if (ds.didDrag) {
      const now = performance.now();
      ds.samples.push({ x: e.clientX, t: now });
      while (ds.samples.length > 2 && now - ds.samples[0].t > 80) {
        ds.samples.shift();
      }

      const dx = e.clientX - ds.startX;
      const dy = Math.max(48, e.clientY - ds.anchorY);
      const rawDeg = -(Math.atan2(dx, dy) * 180) / Math.PI;
      const clampedDeg = Math.max(-28, Math.min(28, rawDeg));

      angleRef.current = clampedDeg;
      if (leanRef.current) {
        gsap.set(leanRef.current, { rotation: clampedDeg });
      }
    }
  };

  const finishDrag = (e: React.PointerEvent<HTMLAnchorElement>) => {
    const ds = dragStateRef.current;
    if (!ds.capturing || e.pointerId !== ds.pointerId) return;

    ds.capturing = false;
    if (ds.didDrag) {
      setCardActive(false);
      onDragThreadState?.(slug, false);
    }

    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture already released.
    }

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (ds.didDrag) {
      suppressClickRef.current = true;
      window.setTimeout(() => {
        suppressClickRef.current = false;
        dragStateRef.current.didDrag = false;
      }, 120);

      let initialVel = 0;
      const samples = ds.samples;
      if (samples.length >= 2) {
        const first = samples[0];
        const last = samples[samples.length - 1];
        const dtSec = Math.max(0.016, (last.t - first.t) / 1000);
        const vxPxPerSec = (last.x - first.x) / dtSec;
        initialVel = Math.max(-165, Math.min(165, -(vxPxPerSec / 140) * 55));
      }

      if (
        !reducedMotion &&
        ds.pointerType === "touch" &&
        (Math.abs(angleRef.current) > 10 || Math.abs(initialVel) > 45)
      ) {
        navigator.vibrate?.(14);
      }

      startSpring(initialVel);
    } else if (!isHoveredRef.current && springRafRef.current === 0) {
      setSwayPaused(false);
    }
  };

  const handleClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (suppressClickRef.current || dragStateRef.current.didDrag) {
      event.preventDefault();
      event.stopPropagation();
      suppressClickRef.current = false;
      return;
    }

    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      return;
    }

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (!reducedMotion) {
      navigator.vibrate?.([8, 40, 14]);
    }

    if (reducedMotion || !swayEnabled) {
      webAudio.playCardThwip();
      try {
        sessionStorage.setItem("yo_intro_done", "1");
      } catch {
        // Ignore storage errors.
      }
      return;
    }

    const pivot = pivotRef.current;
    const webShot = webShotRef.current;
    if (!pivot || !webShot) {
      return;
    }

    event.preventDefault();
    if (isYankingRef.current) return;
    isYankingRef.current = true;
    setSwayPaused(true);

    try {
      sessionStorage.setItem("yo_intro_done", "1");
      sessionStorage.setItem("yo_yank_entry", "1");
    } catch {
      // Ignore storage errors in restricted environments.
    }

    onBeforeYank?.();
    triggerWebYank(pivot, webShot);
  };

  return (
    <div
      ref={pivotRef}
      data-hanging-card="true"
      data-card-slug={slug}
      data-card-active={cardActive ? "true" : "false"}
      data-sway-paused={swayPaused ? "true" : "false"}
      style={swayStyle}
      onMouseEnter={(e) => {
        isHoveredRef.current = true;
        if (!isYankingRef.current) {
          setSwayPaused(true);
          webAudio.playThreadHover(e.clientX / (window.innerWidth || 1));
        }
      }}
      onMouseLeave={() => {
        isHoveredRef.current = false;
        if (
          !isYankingRef.current &&
          !dragStateRef.current.capturing &&
          springRafRef.current === 0
        ) {
          setSwayPaused(false);
        }
      }}
      onFocus={() => {
        if (!isYankingRef.current) setSwayPaused(true);
      }}
      onBlur={() => {
        if (
          !isYankingRef.current &&
          !isHoveredRef.current &&
          springRafRef.current === 0
        ) {
          setSwayPaused(false);
        }
      }}
      className={`relative flex flex-col items-center select-none ${
        swayEnabled ? "hanging-sway" : ""
      } ${className}`}
    >
      {/* Dynamic suit-red to silk web line that shoots up when clicked */}
      <div
        ref={webShotRef}
        aria-hidden="true"
        className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 w-[1.5px] h-[110dvh] bg-gradient-to-t from-[var(--accent)] via-gloss to-transparent opacity-0 origin-bottom shadow-[0_0_10px_rgba(var(--accent-rgb),0.75)]"
      />

      {/* Hairline eyelet pin connecting thread to card */}
      {showEyelet && (
        <span
          data-eyelet="true"
          data-eyelet-slug={slug}
          aria-hidden="true"
          className="relative z-10 -mb-1.5 flex h-2.5 w-2.5 items-center justify-center rounded-full border border-[rgba(var(--accent-rgb),0.72)] bg-raised shadow-[0_0_8px_rgba(var(--accent-rgb),0.4)]"
        >
          <span className="h-1 w-1 rounded-full bg-[var(--accent)]" />
        </span>
      )}

      {/* Inner wrapper driven by drag spring & GSAP quickTo lean */}
      <div
        ref={(node) => {
          leanRef.current = node;
          onRegisterLean?.(node, slug, triggerExternalImpulse);
        }}
        style={{ transformOrigin: "top center", willChange: "transform" }}
        className="w-full"
      >
        <Link
          ref={(node) => {
            surfaceRef.current = node;
            onRegisterCardSurface?.(node, slug);
          }}
          href={href}
          draggable={false}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          onClick={handleClick}
          className={`group relative block w-full min-h-[44px] swatch-card transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-[rgba(var(--accent-rgb),0.74)] hover:shadow-[0_0_44px_rgba(var(--accent-rgb),0.22),0_22px_46px_rgba(2,2,3,0.78),inset_0_1px_0_rgba(var(--accent-rgb),0.45)] active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--accent)] ${
            swayEnabled
              ? "md:cursor-grab md:active:cursor-grabbing"
              : "touch-manipulation"
          } ${compactRow ? "flex items-center gap-3 p-2" : "overflow-hidden"}`}
        >
          {/* Inset stitched seam (cards only, 1px dashed Accent at 52%, 6px inside edge) */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-[6px] z-20 rounded-[4px] border border-dashed"
            style={{
              borderColor: "color-mix(in srgb, var(--accent) 52%, transparent)",
            }}
          />

          <div
            className={`relative overflow-hidden bg-abyss ${
              compactRow
                ? "h-11 w-16 shrink-0 rounded-[4px] border border-white/10"
                : "h-[var(--card-cover-h)] w-full border-b border-white/10"
            }`}
          >
            <div className="card-cover-media h-full w-full">
              <CardPatternCover slug={slug} title={title} cover={item?.cover} />
            </div>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-7 bg-gradient-to-t from-abyss/75 to-transparent"
            />
          </div>

          <div
            className={
              compactRow
                ? "min-w-0 flex-1 flex items-center justify-between gap-2 pr-2"
                : "p-2.5 sm:p-3 flex flex-col gap-1.5"
            }
          >
            <div className="min-w-0">
              <h3 className="font-bodoni text-[clamp(15px,1.15vw,18px)] font-semibold leading-tight text-white truncate">
                {title}
              </h3>
              <p className="mt-0.5 text-[13px] text-white/70 leading-snug line-clamp-1">
                {tagline}
              </p>
            </div>

            <div
              className={`flex flex-wrap gap-1.5 pt-0.5 shrink-0 ${
                compactRow ? "" : "min-h-[44px] content-start"
              }`}
            >
              {chips.map((tech) => (
                <span
                  key={tech}
                  className="rounded-full border border-white/15 bg-transparent px-2 py-0.5 text-[10.5px] font-normal leading-none text-white/78"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </Link>
      </div>
    </div>
  );
}
