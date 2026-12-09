"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import TopNav from "@/components/TopNav";
import FabricWeb from "@/components/background/FabricWeb";
import SkylineSvg from "@/components/SkylineSvg";
import HangingCard from "@/components/HangingCard";
import { useLight } from "@/hooks/useLight";
import { type WorkItem } from "@/data/work";
import { PORTFOLIO_PROFILE } from "@/lib/portfolio";
import { webAudio } from "@/lib/webAudio";

gsap.registerPlugin(useGSAP);

interface WebSlingerHomeProps {
  products: WorkItem[];
  projects: WorkItem[];
}

interface ThreadLine {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  kind: "top" | "card";
  slug?: string;
}

function getRelRect(el: HTMLElement, ancestor: HTMLElement) {
  let x = 0;
  let y = 0;
  let cur: HTMLElement | null = el;
  while (cur && cur !== ancestor) {
    x += cur.offsetLeft;
    y += cur.offsetTop;
    cur = cur.offsetParent as HTMLElement | null;
  }
  return {
    left: x,
    top: y,
    bottom: y + el.offsetHeight,
    width: el.offsetWidth,
    height: el.offsetHeight,
  };
}

function useWebThreads(
  containerRef: React.RefObject<HTMLElement | null>,
  boardSelector: string,
  triggerKey: string,
): ThreadLine[] {
  const [lines, setLines] = useState<ThreadLine[]>([]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const measure = () => {
      if (container.offsetParent === null) return;

      const allBoards = Array.from(
        container.querySelectorAll<HTMLElement>("[data-signboard='true']"),
      ).filter((el) => el.offsetParent !== null);

      const next: ThreadLine[] = [];

      for (const b of allBoards) {
        const r = getRelRect(b, container);
        const leftHangX = r.left + r.width * 0.24;
        const rightHangX = r.left + r.width * 0.76;
        next.push({ x1: leftHangX, y1: 0, x2: leftHangX, y2: r.top + 2, kind: "top" });
        next.push({ x1: rightHangX, y1: 0, x2: rightHangX, y2: r.top + 2, kind: "top" });
      }

      const activeBoardEl = container.querySelector<HTMLElement>(boardSelector);
      if (!activeBoardEl || activeBoardEl.offsetParent === null) {
        setLines(next);
        return;
      }

      const bRect = getRelRect(activeBoardEl, container);
      const bCenterX = bRect.left + bRect.width / 2;

      const eyelets = Array.from(
        container.querySelectorAll<HTMLElement>("[data-eyelet='true']"),
      ).filter((el) => el.offsetParent !== null);

      if (eyelets.length === 1) {
        const eRect = getRelRect(eyelets[0], container);
        const ex = eRect.left + eRect.width / 2;
        const ey = eRect.top + eRect.height / 2;
        next.push({
          x1: bCenterX,
          y1: bRect.bottom - 1,
          x2: ex,
          y2: ey,
          kind: "card",
          slug: eyelets[0].dataset.eyeletSlug,
        });
      } else if (eyelets.length > 1) {
        eyelets.forEach((eyelet, index) => {
          const eRect = getRelRect(eyelet, container);
          const ex = eRect.left + eRect.width / 2;
          const ey = eRect.top + eRect.height / 2;
          const spread =
            eyelets.length > 1
              ? (index / (eyelets.length - 1) - 0.5) * (bRect.width * 0.44)
              : 0;
          next.push({
            x1: bCenterX + spread,
            y1: bRect.bottom - 1,
            x2: ex,
            y2: ey,
            kind: "card",
            slug: eyelet.dataset.eyeletSlug,
          });
        });
      }

      setLines(next);
    };

    const rafId = window.requestAnimationFrame(measure);
    const ro = new ResizeObserver(measure);
    ro.observe(container);
    window.addEventListener("resize", measure, { passive: true });
    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [containerRef, boardSelector, triggerKey]);

  return lines;
}

function WebThreadsSvg({
  lines,
  brightSlug,
  glintIndex,
}: {
  lines: ThreadLine[];
  brightSlug: string | null;
  glintIndex: number | null;
}) {
  const uid = useId();
  const glintAnimRef = useRef<SVGPathElement | null>(null);

  useEffect(() => {
    const el = glintAnimRef.current;
    if (!el || glintIndex === null) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const anim = el.animate(
      [{ strokeDashoffset: 0.28 }, { strokeDashoffset: -1.02 }],
      { duration: 600, easing: "ease-in-out", fill: "forwards" },
    );
    return () => anim.cancel();
  }, [glintIndex]);

  return (
    <svg
      data-web-thread="true"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 h-full w-full overflow-visible"
    >
      <defs>
        <linearGradient id={`thread-top-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--color-gloss)" stopOpacity="0.2" />
          <stop offset="100%" stopColor="var(--color-gloss)" stopOpacity="0.6" />
        </linearGradient>
      </defs>
      {lines.map((line, idx) => {
        const isBright = Boolean(line.slug && brightSlug === line.slug);
        const isGlint = glintIndex === idx;

        if (line.kind === "top") {
          return (
            <g key={`top-${idx}`}>
              <line
                x1={line.x1}
                y1={line.y1}
                x2={line.x2}
                y2={line.y2}
                stroke={`url(#thread-top-${uid})`}
                strokeWidth="1"
              />
              {isGlint && (
                <path
                  key={`glint-top-${idx}-${glintIndex}`}
                  ref={glintAnimRef}
                  d={`M ${line.x1} ${line.y1} L ${line.x2} ${line.y2}`}
                  pathLength={1}
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="1.5"
                  strokeOpacity="0.92"
                  strokeDasharray="0.22 1"
                  strokeDashoffset="0.28"
                  strokeLinecap="round"
                />
              )}
            </g>
          );
        }

        const midX = (line.x1 + line.x2) / 2;
        const midY = line.y1 + (line.y2 - line.y1) * 0.55;
        const pathD = `M ${line.x1} ${line.y1} Q ${midX} ${midY} ${line.x2} ${line.y2}`;
        return (
          <g key={`card-${idx}`}>
            <path
              d={pathD}
              fill="none"
              stroke={isBright ? "var(--accent)" : "var(--color-gloss)"}
              strokeWidth={isBright ? "1.35" : "1"}
              strokeOpacity={isBright ? "0.95" : "0.52"}
              style={{
                transition: "stroke-opacity 180ms ease, stroke-width 180ms ease",
              }}
            />
            {isGlint && (
              <path
                key={`glint-card-${idx}-${glintIndex}`}
                ref={glintAnimRef}
                d={pathD}
                pathLength={1}
                fill="none"
                stroke="var(--accent)"
                strokeWidth="1.6"
                strokeOpacity="0.95"
                strokeDasharray="0.22 1"
                strokeDashoffset="0.28"
                strokeLinecap="round"
              />
            )}
            <circle
              cx={line.x1}
              cy={line.y1}
              r="1.5"
              fill={isBright ? "var(--accent)" : "var(--color-gloss)"}
              fillOpacity={isBright ? "0.98" : "0.65"}
            />
          </g>
        );
      })}
    </svg>
  );
}

const PHOTO_GRAIN_SVG =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='128' height='128'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.16'/%3E%3C/svg%3E\")";

export default function WebSlingerHome({
  products,
  projects,
}: WebSlingerHomeProps) {
  const pathname = usePathname();
  const rootRef = useRef<HTMLDivElement>(null);
  const introBlackoutRef = useRef<HTMLDivElement>(null);
  const desktopStageRef = useRef<HTMLDivElement>(null);
  const desktopProductsColRef = useRef<HTMLDivElement>(null);
  const desktopProjectsColRef = useRef<HTMLDivElement>(null);
  const mobileStageRef = useRef<HTMLDivElement>(null);
  const mobileBoardColRef = useRef<HTMLDivElement>(null);
  const desktopPhotoTiltRef = useRef<HTMLDivElement>(null);
  const mobilePhotoTiltRef = useRef<HTMLDivElement>(null);

  const introTlRef = useRef<gsap.core.Timeline | null>(null);
  const [introFinished, setIntroFinished] = useState(false);

  // Card DOM caches for speculars & spring shake
  const cardSurfaceMapRef = useRef<Map<string, HTMLElement>>(new Map());
  const cachedRectsRef = useRef<Map<string, DOMRect>>(new Map());
  const prevMxMyRef = useRef<Map<string, { mx: number; my: number }>>(new Map());
  const leanNodesRef = useRef<Map<string, HTMLDivElement>>(new Map());
  const leanQuickToRef = useRef<
    Map<
      string,
      {
        rot: gsap.QuickToFunc;
        x: gsap.QuickToFunc;
        impulse?: (velocityDegPerSec: number) => void;
      }
    >
  >(new Map());

  const [activeBoard, setActiveBoard] = useState<"products" | "projects">(
    "products",
  );
  const [nearCardSlug, setNearCardSlug] = useState<string | null>(null);
  const [draggedSlug, setDraggedSlug] = useState<string | null>(null);
  const [shakeCount, setShakeCount] = useState(0);
  const [activeGlint, setActiveGlint] = useState<{
    col: "dp" | "dj" | "mb";
    idx: number;
  } | null>(null);

  const handleShake = useCallback(() => {
    setShakeCount((c) => c + 1);
    let idx = 0;
    leanNodesRef.current.forEach((node, slug) => {
      if (node.offsetParent === null) return;
      const entry = leanQuickToRef.current.get(slug);
      if (entry?.impulse) {
        const dir = idx % 2 === 0 ? 1 : -1;
        entry.impulse(dir * (70 + (idx % 3) * 18));
      }
      idx += 1;
    });
  }, []);

  const {
    lightRef,
    reducedMotion,
    needsTiltPermission,
    requestTiltPermission,
    registerFrameListener,
  } = useLight({
    lerp: 0.12,
    idleAfterMs: 3000,
    shakeThreshold: 12,
    onShake: handleShake,
  });

  // Desktop shows first 3 projects + "All projects" card
  const desktopProjects = projects.slice(0, 3);
  const showDesktopAllCard = projects.length > 3;

  // Mobile/tablet swaps between Products and Projects
  const mobileProjectsTwo = projects.slice(0, 2);
  const tabletProjectsThree = projects.slice(0, 3);

  const desktopProductLines = useWebThreads(
    desktopProductsColRef,
    "[data-signboard='true']",
    `dp-${products.length}`,
  );
  const desktopProjectLines = useWebThreads(
    desktopProjectsColRef,
    "[data-signboard='true']",
    `dj-${desktopProjects.length}-${showDesktopAllCard}`,
  );
  const mobileBoardLines = useWebThreads(
    mobileBoardColRef,
    `[data-board-kind='${activeBoard}']`,
    `mb-${activeBoard}-${products.length}-${projects.length}`,
  );

  const refreshCardRects = useCallback(() => {
    const next = new Map<string, DOMRect>();
    cardSurfaceMapRef.current.forEach((el, slug) => {
      if (el.offsetParent !== null) {
        next.set(slug, el.getBoundingClientRect());
      }
    });
    cachedRectsRef.current = next;
  }, []);

  const handleRegisterCardSurface = useCallback(
    (el: HTMLElement | null, slug: string) => {
      if (!el) {
        cardSurfaceMapRef.current.delete(slug);
        cachedRectsRef.current.delete(slug);
        return;
      }
      cardSurfaceMapRef.current.set(slug, el);
      if (el.offsetParent !== null) {
        cachedRectsRef.current.set(slug, el.getBoundingClientRect());
      }
    },
    [],
  );

  const handleRegisterLean = useCallback(
    (
      el: HTMLDivElement | null,
      slug: string,
      impulse?: (velocityDegPerSec: number) => void,
    ) => {
      if (!el) {
        leanNodesRef.current.delete(slug);
        leanQuickToRef.current.delete(slug);
        return;
      }
      leanNodesRef.current.set(slug, el);
      leanQuickToRef.current.set(slug, {
        rot: gsap.quickTo(el, "rotation", { duration: 0.45, ease: "power3.out" }),
        x: gsap.quickTo(el, "x", { duration: 0.45, ease: "power3.out" }),
        impulse,
      });
    },
    [],
  );

  const handleDragThreadState = useCallback((slug: string, active: boolean) => {
    setDraggedSlug((prev) => {
      if (active) return slug;
      return prev === slug ? null : prev;
    });
  }, []);

  const handleBeforeYank = useCallback(() => {
    if (introTlRef.current && introTlRef.current.isActive()) {
      introTlRef.current.progress(1);
    }
    setIntroFinished(true);
  }, []);

  // Lock scrolling ONLY while active route is "/"
  useEffect(() => {
    if (pathname !== "/") return;
    const html = document.documentElement;
    const body = document.body;
    html.classList.add("home-no-scroll");
    body.classList.add("home-no-scroll");
    return () => {
      html.classList.remove("home-no-scroll");
      body.classList.remove("home-no-scroll");
    };
  }, [pathname]);

  // Keep cached card rects fresh across resize & mobile board swaps
  useEffect(() => {
    const id = window.requestAnimationFrame(refreshCardRects);
    window.addEventListener("resize", refreshCardRects, { passive: true });
    return () => {
      window.cancelAnimationFrame(id);
      window.removeEventListener("resize", refreshCardRects);
    };
  }, [activeBoard, refreshCardRects]);

  // Traveling thread glint scheduler: 8-14s random interval, 600ms pulse, never two at once
  useEffect(() => {
    if (pathname !== "/" || reducedMotion) return;

    let timerId = 0;
    let clearId = 0;

    const scheduleNext = () => {
      const waitMs = 8000 + Math.random() * 6000;
      timerId = window.setTimeout(() => {
        if (document.hidden) {
          scheduleNext();
          return;
        }
        const isDesktop = window.matchMedia("(min-width: 1280px)").matches;
        if (isDesktop) {
          const total = desktopProductLines.length + desktopProjectLines.length;
          if (total > 0) {
            const pick = Math.floor(Math.random() * total);
            if (pick < desktopProductLines.length) {
              setActiveGlint({ col: "dp", idx: pick });
            } else {
              setActiveGlint({
                col: "dj",
                idx: pick - desktopProductLines.length,
              });
            }
          }
        } else if (mobileBoardLines.length > 0) {
          const pick = Math.floor(Math.random() * mobileBoardLines.length);
          setActiveGlint({ col: "mb", idx: pick });
        }

        clearId = window.setTimeout(() => {
          setActiveGlint(null);
          scheduleNext();
        }, 650);
      }, waitMs);
    };

    scheduleNext();
    return () => {
      window.clearTimeout(timerId);
      window.clearTimeout(clearId);
    };
  }, [
    pathname,
    reducedMotion,
    desktopProductLines.length,
    desktopProjectLines.length,
    mobileBoardLines.length,
  ]);

  // Drive card speculars (--mx/--my) and photo 3D tilt (3deg) from unified useLight rAF loop
  useEffect(() => {
    if (pathname !== "/") return;

    const deskPhoto = desktopPhotoTiltRef.current;
    const mobPhoto = mobilePhotoTiltRef.current;

    const deskRotX = deskPhoto
      ? gsap.quickTo(deskPhoto, "rotationX", { duration: 0.45, ease: "power3.out" })
      : null;
    const deskRotY = deskPhoto
      ? gsap.quickTo(deskPhoto, "rotationY", { duration: 0.45, ease: "power3.out" })
      : null;
    const mobRotX = mobPhoto
      ? gsap.quickTo(mobPhoto, "rotationX", { duration: 0.45, ease: "power3.out" })
      : null;
    const mobRotY = mobPhoto
      ? gsap.quickTo(mobPhoto, "rotationY", { duration: 0.45, ease: "power3.out" })
      : null;

    if (deskPhoto) gsap.set(deskPhoto, { transformPerspective: 800 });
    if (mobPhoto) gsap.set(mobPhoto, { transformPerspective: 800 });

    const unsub = registerFrameListener((light) => {
      const pxX = light.lx * light.width;
      const pxY = light.ly * light.height;

      // Update each visible card's local specular --mx / --my from cached rect only when shifted meaningfully
      cardSurfaceMapRef.current.forEach((el, slug) => {
        const rect = cachedRectsRef.current.get(slug);
        if (!rect || rect.width <= 0 || rect.height <= 0) return;
        const mxNum = ((pxX - rect.left) / rect.width) * 100;
        const myNum = ((pxY - rect.top) / rect.height) * 100;
        const prev = prevMxMyRef.current.get(slug);
        if (
          prev &&
          Math.abs(mxNum - prev.mx) < 0.6 &&
          Math.abs(myNum - prev.my) < 0.6
        ) {
          return;
        }
        prevMxMyRef.current.set(slug, { mx: mxNum, my: myNum });
        el.style.setProperty("--mx", `${mxNum.toFixed(1)}%`);
        el.style.setProperty("--my", `${myNum.toFixed(1)}%`);
      });

      if (reducedMotion) return;

      // Unified light drives 3D photo tilt (max 3deg) on desktop & mobile tilt
      const nx = Math.max(-1, Math.min(1, (light.lx - 0.5) * 2));
      const ny = Math.max(-1, Math.min(1, (light.ly - 0.42) * 2));
      if (deskPhoto && deskPhoto.offsetParent !== null) {
        deskRotY?.(nx * 3);
        deskRotX?.(-ny * 3);
      }
      if (mobPhoto && mobPhoto.offsetParent !== null) {
        mobRotY?.(nx * 3);
        mobRotX?.(-ny * 3);
      }
    });

    return () => unsub();
  }, [pathname, reducedMotion, registerFrameListener]);

  // Desktop pointer proximity: cards lean away up to 2deg within 150px (coalesced in rAF using cached rects)
  useEffect(() => {
    if (pathname !== "/" || reducedMotion) return;

    let proxRaf = 0;
    let lastX = 0;
    let lastY = 0;

    const evaluateProximity = () => {
      proxRaf = 0;
      let closestSlug: string | null = null;
      let closestDist = 150;

      leanNodesRef.current.forEach((node, slug) => {
        if (node.offsetParent === null) return;
        const quick = leanQuickToRef.current.get(slug);
        const r = cachedRectsRef.current.get(slug);
        if (!quick || !r) return;

        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        const dx = cx - lastX;
        const dy = cy - lastY;
        const clampedX = Math.max(r.left, Math.min(lastX, r.right));
        const clampedY = Math.max(r.top, Math.min(lastY, r.bottom));
        const ddx = lastX - clampedX;
        const ddy = lastY - clampedY;
        const dist = Math.sqrt(ddx * ddx + ddy * ddy);

        if (dist < 150) {
          const strength = 1 - dist / 150;
          const horizSign = dx >= 0 ? 1 : -1;
          const angle = Math.max(-2, Math.min(2, -horizSign * strength * 2));
          quick.rot(angle);
          quick.x(horizSign * strength * 3);

          const centerDist = Math.sqrt(dx * dx + dy * dy);
          if (dist < closestDist || (closestSlug === null && centerDist < 260)) {
            closestDist = dist;
            closestSlug = slug;
          }
        } else {
          quick.rot(0);
          quick.x(0);
        }
      });

      setNearCardSlug((prev) => (prev === closestSlug ? prev : closestSlug));
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      if (draggedSlug !== null) return;
      lastX = e.clientX;
      lastY = e.clientY;
      if (!proxRaf) {
        proxRaf = window.requestAnimationFrame(evaluateProximity);
      }
    };

    const onPointerLeave = () => {
      if (proxRaf) {
        window.cancelAnimationFrame(proxRaf);
        proxRaf = 0;
      }
      leanQuickToRef.current.forEach((quick) => {
        quick.rot(0);
        quick.x(0);
      });
      setNearCardSlug(null);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);
    return () => {
      if (proxRaf) window.cancelAnimationFrame(proxRaf);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", onPointerLeave);
    };
  }, [draggedSlug, pathname, reducedMotion]);

  // First-visit-per-session intro (darkness + max 2 soft flickers >=400ms apart, headline L->R reveal, power3/expo drop)
  useGSAP(
    () => {
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      const isDesktop = window.matchMedia("(min-width: 1280px)").matches;
      const visibleStage = isDesktop
        ? desktopStageRef.current
        : mobileStageRef.current;

      const blackout = introBlackoutRef.current;

      if (!visibleStage) return;

      const cards = Array.from(
        visibleStage.querySelectorAll<HTMLDivElement>(
          "[data-hanging-card='true']",
        ),
      );
      const headlines = Array.from(
        visibleStage.querySelectorAll<HTMLElement>("[data-hero-headline='true']"),
      );

      if (reduced) {
        setIntroFinished(true);
        if (blackout) gsap.set(blackout, { opacity: 0, display: "none" });
        return;
      }

      let playedBefore = false;
      try {
        playedBefore = sessionStorage.getItem("yo_intro_done") === "1";
      } catch {
        playedBefore = false;
      }

      if (playedBefore) {
        setIntroFinished(true);
        if (blackout) gsap.set(blackout, { opacity: 0, display: "none" });
        return;
      }

      const threads = Array.from(
        visibleStage.querySelectorAll<HTMLElement>("[data-web-thread='true']"),
      );
      const boards = Array.from(
        visibleStage.querySelectorAll<HTMLElement>("[data-signboard='true']"),
      );

      const tl = gsap.timeline({
        onComplete: () => {
          try {
            sessionStorage.setItem("yo_intro_done", "1");
          } catch {
            // Ignore storage errors.
          }
          setIntroFinished(true);
          refreshCardRects();
          if (blackout) gsap.set(blackout, { display: "none" });
        },
      });

      introTlRef.current = tl;

      if (blackout) {
        tl.set(blackout, { opacity: 0.94, display: "block" })
          .to(blackout, { opacity: 0.34, duration: 0.36, ease: "power2.out" }, 0)
          .to(blackout, { opacity: 0.46, duration: 0.08, ease: "sine.inOut" }, 0.42)
          .to(blackout, { opacity: 0.24, duration: 0.14, ease: "power2.out" }, 0.5)
          .to(blackout, { opacity: 0.36, duration: 0.08, ease: "sine.inOut" }, 0.92)
          .to(blackout, { opacity: 0, duration: 0.55, ease: "power3.out" }, 1.0);
      }

      tl.from(
        threads,
        {
          scaleY: 0,
          transformOrigin: "top center",
          duration: 0.32,
          stagger: 0.03,
          ease: "power3.out",
        },
        0.12,
      )
        .from(
          boards,
          {
            y: -44,
            opacity: 0,
            duration: 0.54,
            stagger: 0.06,
            ease: "power3.out",
            clearProps: "transform,opacity",
          },
          0.22,
        )
        .from(
          cards,
          {
            y: -76,
            opacity: 0,
            duration: 0.64,
            stagger: 0.05,
            ease: "expo.out",
            clearProps: "opacity,transform",
          },
          0.32,
        )
        .fromTo(
          headlines,
          { clipPath: "inset(0 100% 0 0)" },
          {
            clipPath: "inset(0 0% 0 0)",
            duration: 0.9,
            ease: "power3.out",
            clearProps: "clipPath",
          },
          0.28,
        );
    },
    { scope: rootRef },
  );

  const desktopCardDropClass = (index: number) => {
    if (index === 1) return "[@media(min-height:760px)]:mt-5";
    if (index === 2) return "[@media(min-height:760px)]:mt-1.5";
    if (index === 3) return "[@media(min-height:760px)]:mt-6";
    return "";
  };

  const brightThreadSlug = draggedSlug ?? nearCardSlug;

  return (
    <div
      ref={rootRef}
      data-home-screen="true"
      className="relative flex h-dvh w-full flex-col justify-between overflow-hidden"
    >
      <FabricWeb
        lightRef={lightRef}
        reducedMotion={reducedMotion}
        shakeCount={shakeCount}
      />

      {/* Intro light reveal scrim */}
      <div
        ref={introBlackoutRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-40 bg-abyss opacity-0"
      />

      <TopNav transparent />

      {/* ═══ Desktop Layout (>= xl: 1280px+) ═══ */}
      <main
        ref={desktopStageRef}
        className="relative z-10 mx-auto hidden min-h-0 w-full max-w-[1440px] flex-1 xl:grid grid-cols-[clamp(225px,18vw,295px)_1fr] items-start gap-5 px-6 pb-[var(--skyline-h)]"
      >
        {/* Left Identity Column */}
        <section
          aria-label="Introduction"
          data-no-fabric="true"
          className="flex h-full flex-col justify-center pb-4"
        >
          <div
            ref={desktopPhotoTiltRef}
            className="relative w-[clamp(150px,13vw,202px)] rounded-[6px] border border-[rgba(var(--accent-rgb),0.45)] bg-raised/80 shadow-[0_0_40px_rgba(var(--accent-rgb),0.14),0_18px_40px_rgba(2,2,3,0.72),inset_0_1px_0_rgba(var(--accent-rgb),0.32)]"
          >
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[5px]">
              <Image
                src={PORTFOLIO_PROFILE.profileImage}
                alt={PORTFOLIO_PROFILE.name}
                fill
                priority
                quality={90}
                sizes="(max-width: 1280px) 155px, 202px"
                className="portrait-mask object-cover object-[50%_58%] scale-[1.35] saturate-[0.15] contrast-[1.12] brightness-[0.94]"
              />
              {/* Subtle crimson suit highlight glaze + red-edge rim light */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-[rgba(var(--accent-rgb),0.08)] to-transparent"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-[rgba(var(--accent-rgb),0.34)] via-[rgba(var(--accent-rgb),0.12)] to-transparent"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{ backgroundImage: PHOTO_GRAIN_SVG }}
              />
            </div>
          </div>

          <div
            className="relative mt-4 py-1"
            style={{
              background:
                "radial-gradient(ellipse at 35% 50%, rgba(2, 2, 3, 0.72) 0%, rgba(2, 2, 3, 0.34) 55%, transparent 82%)",
            }}
          >
            <p className="text-[clamp(17px,1.35vw,21px)] font-medium tracking-tight text-white/85">
              {PORTFOLIO_PROFILE.name}
            </p>
            <h1
              data-hero-headline="true"
              className="mt-1 font-bodoni text-[clamp(30px,2.55vw,44px)] font-semibold leading-[0.98] headline-underglow"
            >
              {PORTFOLIO_PROFILE.headline}
            </h1>
          </div>
        </section>

        {/* Right Hanging Boards Stage */}
        <section
          aria-label="Featured products and projects"
          className="flex h-full min-w-0 items-start justify-between gap-5"
        >
          {/* Products Signboard + Card */}
          <div
            ref={desktopProductsColRef}
            className="relative flex shrink-0 flex-col items-center pt-[var(--thread-top-h)]"
          >
            <WebThreadsSvg
              lines={desktopProductLines}
              brightSlug={brightThreadSlug}
              glintIndex={activeGlint?.col === "dp" ? activeGlint.idx : null}
            />

            <div
              data-signboard="true"
              className="relative z-10 plaque-surface px-5 py-1.5 font-bodoni text-[clamp(22px,1.75vw,28px)] font-semibold leading-none text-white"
              style={{
                borderBottomColor:
                  "color-mix(in srgb, var(--accent) 62%, rgba(242, 242, 239, 0.12))",
              }}
            >
              Products
            </div>

            <div className="relative z-10 mt-[var(--thread-card-h)] flex items-start justify-center gap-3 [@media(min-height:760px)]:mt-[calc(var(--thread-card-h)+10px)]">
              {products.map((product) => (
                <HangingCard
                  key={product.slug}
                  item={product}
                  className="w-[clamp(186px,14vw,220px)]"
                  onBeforeYank={handleBeforeYank}
                  onRegisterCardSurface={handleRegisterCardSurface}
                  onRegisterLean={handleRegisterLean}
                  onDragThreadState={handleDragThreadState}
                />
              ))}
            </div>
          </div>

          {/* Projects Signboard + Cards */}
          <div
            ref={desktopProjectsColRef}
            className="relative flex min-w-0 flex-1 flex-col items-center pt-[var(--thread-top-h)]"
          >
            <WebThreadsSvg
              lines={desktopProjectLines}
              brightSlug={brightThreadSlug}
              glintIndex={activeGlint?.col === "dj" ? activeGlint.idx : null}
            />

            <div
              data-signboard="true"
              className="relative z-10 plaque-surface px-5 py-1.5 font-bodoni text-[clamp(22px,1.75vw,28px)] font-semibold leading-none text-white"
              style={{
                borderBottomColor:
                  "color-mix(in srgb, var(--accent) 62%, rgba(242, 242, 239, 0.12))",
              }}
            >
              Projects
            </div>

            <div className="relative z-10 mt-[var(--thread-card-h)] flex w-full items-start justify-center gap-2.5 2xl:gap-3.5">
              {desktopProjects.map((project, index) => (
                <HangingCard
                  key={project.slug}
                  item={project}
                  className={`w-[clamp(182px,13.8vw,216px)] ${desktopCardDropClass(index)}`}
                  onBeforeYank={handleBeforeYank}
                  onRegisterCardSurface={handleRegisterCardSurface}
                  onRegisterLean={handleRegisterLean}
                  onDragThreadState={handleDragThreadState}
                />
              ))}
              {showDesktopAllCard && (
                <HangingCard
                  allProjectsCount={projects.length}
                  className={`w-[clamp(182px,13.8vw,216px)] ${desktopCardDropClass(3)}`}
                  onBeforeYank={handleBeforeYank}
                  onRegisterCardSurface={handleRegisterCardSurface}
                  onRegisterLean={handleRegisterLean}
                  onDragThreadState={handleDragThreadState}
                />
              )}
            </div>
          </div>
        </section>
      </main>

      {/* ═══ Mobile & Tablet Layout (< xl: 360px..1279px) ═══ */}
      <main
        ref={mobileStageRef}
        className="relative z-10 mx-auto flex min-h-0 w-full max-w-[960px] flex-1 flex-col px-3.5 sm:px-6 pb-[calc(var(--skyline-h)+6px)] xl:hidden [@media(max-height:520px)]:grid [@media(max-height:520px)]:grid-cols-[170px_minmax(0,1fr)] [@media(max-height:520px)]:items-start [@media(max-height:520px)]:gap-3"
      >
        {/* Top identity strip */}
        <section
          aria-label="Introduction"
          data-no-fabric="true"
          className="flex flex-col gap-1.5 pt-0.5 sm:pt-1 [@media(max-height:520px)]:pt-0"
        >
          <div className="flex items-center gap-3.5 sm:gap-5 [@media(max-height:520px)]:gap-2.5">
            <div
              ref={mobilePhotoTiltRef}
              className="w-[68px] sm:w-[92px] [@media(max-height:520px)]:w-[52px] shrink-0 rounded-[6px] border border-[rgba(var(--accent-rgb),0.45)] bg-raised/80 shadow-[0_0_32px_rgba(var(--accent-rgb),0.14),0_14px_30px_rgba(2,2,3,0.68),inset_0_1px_0_rgba(var(--accent-rgb),0.3)]"
            >
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[5px]">
                <Image
                  src={PORTFOLIO_PROFILE.profileImage}
                  alt={PORTFOLIO_PROFILE.name}
                  fill
                  priority
                  quality={90}
                  sizes="(max-width: 640px) 68px, 92px"
                  className="portrait-mask object-cover object-[50%_58%] scale-[1.35] saturate-[0.15] contrast-[1.12] brightness-[0.94]"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 right-0 w-4 bg-gradient-to-l from-[rgba(var(--accent-rgb),0.34)] to-transparent"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{ backgroundImage: PHOTO_GRAIN_SVG }}
                />
              </div>
            </div>

            <div
              className="min-w-0 py-0.5"
              style={{
                background:
                  "radial-gradient(ellipse at 30% 50%, rgba(2, 2, 3, 0.65) 0%, transparent 80%)",
              }}
            >
              <p className="text-base sm:text-xl font-medium text-white/90 leading-tight [@media(max-height:520px)]:text-sm">
                {PORTFOLIO_PROFILE.name}
              </p>
              <h1
                data-hero-headline="true"
                className="hidden sm:block mt-1 font-bodoni text-[clamp(26px,4.5vw,38px)] font-semibold leading-[0.98] headline-underglow [@media(max-height:520px)]:hidden"
              >
                {PORTFOLIO_PROFILE.headline}
              </h1>
            </div>
          </div>

          <h1
            data-hero-headline="true"
            className="sm:hidden [@media(max-height:520px)]:block font-bodoni text-[clamp(24px,6.8vw,34px)] [@media(max-height:520px)]:text-[21px] font-semibold leading-[0.98] headline-underglow"
            style={{
              background:
                "radial-gradient(ellipse at 35% 50%, rgba(2, 2, 3, 0.6) 0%, transparent 82%)",
            }}
          >
            {PORTFOLIO_PROFILE.headline}
          </h1>
        </section>

        {/* Signboards + Hanging Tray wrapper */}
        <div
          ref={mobileBoardColRef}
          className="relative flex min-h-0 min-w-0 flex-1 flex-col items-center pt-[var(--thread-top-h)]"
        >
          <WebThreadsSvg
            lines={mobileBoardLines}
            brightSlug={brightThreadSlug}
            glintIndex={activeGlint?.col === "mb" ? activeGlint.idx : null}
          />

          {/* Interactive signboards row */}
          <div className="relative z-10 flex items-start justify-center gap-4 sm:gap-8">
            <button
              type="button"
              data-signboard="true"
              data-board-kind="products"
              aria-pressed={activeBoard === "products"}
              onClick={() => {
                webAudio.playUiTap(true);
                setActiveBoard("products");
              }}
              className={`min-h-[44px] cursor-pointer plaque-surface px-4 sm:px-6 py-1 font-bodoni text-[clamp(18px,4.2vw,24px)] [@media(max-height:520px)]:text-lg font-semibold leading-none transition-all duration-150 ${
                activeBoard === "products"
                  ? "text-white shadow-[0_0_24px_rgba(242,242,239,0.08),0_14px_30px_rgba(2,2,3,0.65)]"
                  : "text-white/65 opacity-80 hover:opacity-100"
              }`}
              style={
                activeBoard === "products"
                  ? {
                      borderColor:
                        "color-mix(in srgb, var(--accent) 55%, rgba(242, 242, 239, 0.2))",
                    }
                  : undefined
              }
            >
              Products
            </button>

            <button
              type="button"
              data-signboard="true"
              data-board-kind="projects"
              aria-pressed={activeBoard === "projects"}
              onClick={() => {
                webAudio.playUiTap(true);
                setActiveBoard("projects");
              }}
              className={`min-h-[44px] cursor-pointer plaque-surface px-4 sm:px-6 py-1 font-bodoni text-[clamp(18px,4.2vw,24px)] [@media(max-height:520px)]:text-lg font-semibold leading-none transition-all duration-150 ${
                activeBoard === "projects"
                  ? "text-white shadow-[0_0_24px_rgba(242,242,239,0.08),0_14px_30px_rgba(2,2,3,0.65)]"
                  : "text-white/65 opacity-80 hover:opacity-100"
              }`}
              style={
                activeBoard === "projects"
                  ? {
                      borderColor:
                        "color-mix(in srgb, var(--accent) 55%, rgba(242, 242, 239, 0.2))",
                    }
                  : undefined
              }
            >
              Projects
            </button>
          </div>

          {/* Active hanging tray */}
          <section
            aria-label={
              activeBoard === "products"
                ? "Hanging products"
                : "Hanging projects"
            }
            className="relative z-10 mt-[var(--thread-card-h)] flex min-h-0 w-full flex-1 flex-col items-center justify-start"
          >
            {activeBoard === "products" ? (
              <>
                <div className="flex w-full items-center justify-center gap-4">
                  {products.map((product) => (
                    <HangingCard
                      key={product.slug}
                      item={product}
                      className="w-[min(220px,64vw)] sm:w-[220px]"
                      onBeforeYank={handleBeforeYank}
                      onRegisterCardSurface={handleRegisterCardSurface}
                      onRegisterLean={handleRegisterLean}
                      onDragThreadState={handleDragThreadState}
                    />
                  ))}
                </div>
                <p className="mt-2 [@media(max-height:520px)]:hidden select-none text-xs font-normal text-white/65">
                  Tap a board to swap
                </p>
              </>
            ) : (
              <>
                {/* Phone (< sm) or tall: 2 project cards + compact All projects card */}
                <div className="flex w-full max-w-[360px] flex-col items-center gap-2 sm:hidden [@media(max-height:520px)]:hidden">
                  <div className="grid w-full grid-cols-2 gap-2.5">
                    {mobileProjectsTwo.map((project) => (
                      <HangingCard
                        key={project.slug}
                        item={project}
                        className="w-full"
                        onBeforeYank={handleBeforeYank}
                        onRegisterCardSurface={handleRegisterCardSurface}
                        onRegisterLean={handleRegisterLean}
                        onDragThreadState={handleDragThreadState}
                      />
                    ))}
                  </div>
                  {projects.length > 2 && (
                    <HangingCard
                      allProjectsCount={projects.length}
                      compactRow
                      className="w-full"
                      onBeforeYank={handleBeforeYank}
                      onRegisterCardSurface={handleRegisterCardSurface}
                      onRegisterLean={handleRegisterLean}
                      onDragThreadState={handleDragThreadState}
                    />
                  )}
                </div>

                {/* Landscape very short screen (<520px height): 1 project card + All card in 1 row */}
                <div className="hidden [@media(max-height:520px)]:grid w-full max-w-[400px] grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-2">
                  {mobileProjectsTwo.slice(0, 1).map((project) => (
                    <HangingCard
                      key={project.slug}
                      item={project}
                      className="w-full min-w-0"
                      onBeforeYank={handleBeforeYank}
                      onRegisterCardSurface={handleRegisterCardSurface}
                      onRegisterLean={handleRegisterLean}
                      onDragThreadState={handleDragThreadState}
                    />
                  ))}
                  {projects.length > 1 && (
                    <HangingCard
                      allProjectsCount={projects.length}
                      className="w-full min-w-0"
                      onBeforeYank={handleBeforeYank}
                      onRegisterCardSurface={handleRegisterCardSurface}
                      onRegisterLean={handleRegisterLean}
                      onDragThreadState={handleDragThreadState}
                    />
                  )}
                </div>

                {/* Tablet (sm..lg, tall enough): 3 project cards + All projects in one row */}
                <div className="hidden sm:grid [@media(max-height:520px)]:hidden w-full max-w-[840px] grid-cols-4 gap-3">
                  {tabletProjectsThree.map((project) => (
                    <HangingCard
                      key={project.slug}
                      item={project}
                      className="w-full"
                      onBeforeYank={handleBeforeYank}
                      onRegisterCardSurface={handleRegisterCardSurface}
                      onRegisterLean={handleRegisterLean}
                      onDragThreadState={handleDragThreadState}
                    />
                  ))}
                  {projects.length > 3 && (
                    <HangingCard
                      allProjectsCount={projects.length}
                      className="w-full"
                      onBeforeYank={handleBeforeYank}
                      onRegisterCardSurface={handleRegisterCardSurface}
                      onRegisterLean={handleRegisterLean}
                      onDragThreadState={handleDragThreadState}
                    />
                  )}
                </div>

                <p className="mt-1.5 [@media(max-height:520px)]:hidden select-none text-xs font-normal text-white/65">
                  Tap a board to swap
                </p>
              </>
            )}
          </section>
        </div>
      </main>

      {/* Subtle web-styled interactive hint above bottom skyline edge */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 select-none [@media(max-height:460px)]:hidden ${
          needsTiltPermission && introFinished && !reducedMotion
            ? "bottom-12"
            : "bottom-2 sm:bottom-3"
        }`}
      >
        <svg
          width="24"
          height="10"
          viewBox="0 0 24 10"
          fill="none"
          className="hidden sm:block shrink-0"
        >
          <path
            d="M0 5 Q 12 7.5 23 5"
            stroke="var(--color-gloss)"
            strokeOpacity="0.32"
            strokeWidth="1"
          />
          <circle
            cx="21.5"
            cy="5"
            r="1.5"
            fill="var(--accent)"
            fillOpacity="0.85"
          />
        </svg>

        <div className="flex items-center gap-1.5 rounded-full border border-[rgba(var(--accent-rgb),0.36)] bg-abyss/90 px-3 py-1 shadow-[0_6px_18px_rgba(2,2,3,0.78),0_0_20px_rgba(var(--accent-rgb),0.14),inset_0_1px_0_rgba(var(--accent-rgb),0.22)]">
          <svg
            width="13"
            height="13"
            viewBox="0 0 16 16"
            fill="none"
            className="shrink-0"
          >
            <line
              x1="8"
              y1="1"
              x2="8"
              y2="15"
              stroke="var(--color-gloss)"
              strokeOpacity="0.48"
              strokeWidth="0.9"
            />
            <line
              x1="1"
              y1="8"
              x2="15"
              y2="8"
              stroke="var(--color-gloss)"
              strokeOpacity="0.48"
              strokeWidth="0.9"
            />
            <line
              x1="3"
              y1="3"
              x2="13"
              y2="13"
              stroke="var(--color-gloss)"
              strokeOpacity="0.36"
              strokeWidth="0.8"
            />
            <line
              x1="13"
              y1="3"
              x2="3"
              y2="13"
              stroke="var(--color-gloss)"
              strokeOpacity="0.36"
              strokeWidth="0.8"
            />
            <polygon
              points="8,3.6 12.4,8 8,12.4 3.6,8"
              stroke="var(--color-gloss)"
              strokeOpacity="0.55"
              strokeWidth="0.85"
            />
            <circle cx="8" cy="8" r="1.4" fill="var(--accent)" />
          </svg>
          <span className="whitespace-nowrap text-[11px] sm:text-xs font-normal text-white/75">
            Pull the web strings
          </span>
        </div>

        <svg
          width="24"
          height="10"
          viewBox="0 0 24 10"
          fill="none"
          className="hidden sm:block shrink-0"
        >
          <path
            d="M1 5 Q 12 7.5 24 5"
            stroke="var(--color-gloss)"
            strokeOpacity="0.32"
            strokeWidth="1"
          />
          <circle
            cx="2.5"
            cy="5"
            r="1.5"
            fill="var(--accent)"
            fillOpacity="0.85"
          />
        </svg>
      </div>

      {/* iOS Motion Permission Pill (bottom center, shown only when DeviceOrientationEvent.requestPermission exists) */}
      {needsTiltPermission && introFinished && !reducedMotion && (
        <button
          type="button"
          onClick={() => void requestTiltPermission()}
          className="fixed bottom-3 left-1/2 -translate-x-1/2 z-30 cursor-pointer rounded-full border border-white/15 bg-raised/90 px-3.5 py-1.5 text-xs font-medium text-white/70 shadow-[0_8px_24px_rgba(2,2,3,0.75)] transition-colors duration-150 hover:border-white/30 hover:text-white"
        >
          Enable tilt
        </button>
      )}

      {/* Bottom Skyline Silhouette */}
      <div className="pointer-events-none absolute bottom-0 left-0 right-0 z-0">
        <SkylineSvg />
      </div>
    </div>
  );
}
