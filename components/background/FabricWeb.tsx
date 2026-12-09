"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import type { LightState } from "@/hooks/useLight";
import { createWebSimulation, type WebSimulation } from "@/lib/webSim";
import { webAudio } from "@/lib/webAudio";

export const FABRIC_WEB_CONFIG = {
  torchRadius: 280,
  torchAlpha: 0.2,
  baseVisibility: 0.09,
  nodeCount: 700,
  fogAlpha: 0.05,
  grainAlpha: 0.04,
  heartbeatEveryMs: 7000,
  pluckRadius: 120,
} as const;

interface ThemePalette {
  abyssRgb: string;
  slateRgb: string;
  glossRgb: string;
  whiteRgb: string;
  accentRgb: string;
  fogRgb: string;
  isGhostAccent: boolean;
}

function hexOrCssToRgb(raw: string, fallback: string): string {
  const val = raw.trim();
  if (!val) return fallback;
  if (val.startsWith("#")) {
    let hex = val.slice(1);
    if (hex.length === 3) {
      hex = hex
        .split("")
        .map((c) => c + c)
        .join("");
    }
    if (hex.length === 6) {
      const r = parseInt(hex.slice(0, 2), 16);
      const g = parseInt(hex.slice(2, 4), 16);
      const b = parseInt(hex.slice(4, 6), 16);
      if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
        return `${r}, ${g}, ${b}`;
      }
    }
  }
  const rgbMatch = val.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i);
  if (rgbMatch) {
    return `${Math.round(Number(rgbMatch[1]))}, ${Math.round(Number(rgbMatch[2]))}, ${Math.round(Number(rgbMatch[3]))}`;
  }
  if (/^\d+\s*,\s*\d+\s*,\s*\d+$/.test(val)) {
    return val;
  }
  return fallback;
}

function readThemePalette(): ThemePalette {
  const styles = getComputedStyle(document.documentElement);
  const glossRgb = hexOrCssToRgb(styles.getPropertyValue("--color-gloss"), "233, 237, 243");
  const accentRgb = hexOrCssToRgb(
    styles.getPropertyValue("--accent-rgb") || styles.getPropertyValue("--accent"),
    glossRgb,
  );
  const preset = document.documentElement.dataset.accent ?? "ghost";

  return {
    abyssRgb: hexOrCssToRgb(styles.getPropertyValue("--color-abyss"), "2, 2, 3"),
    slateRgb: hexOrCssToRgb(styles.getPropertyValue("--color-slate"), "90, 94, 102"),
    glossRgb,
    whiteRgb: hexOrCssToRgb(styles.getPropertyValue("--color-white"), "242, 242, 239"),
    accentRgb,
    fogRgb: hexOrCssToRgb(styles.getPropertyValue("--color-fog"), "138, 143, 152"),
    isGhostAccent: preset === "ghost" || accentRgb === glossRgb,
  };
}

/**
 * Pre-renders a crisp 512x512 monochrome noise tile (displayed at 256 CSS px for 2x HD density).
 */
export function buildMonoNoiseTile512(alpha: number): string {
  const size = 512;
  const tile = document.createElement("canvas");
  tile.width = size;
  tile.height = size;
  const ctx = tile.getContext("2d");
  if (!ctx) return "";

  const img = ctx.createImageData(size, size);
  const data = img.data;
  const maxByte = Math.round(255 * Math.min(0.14, Math.max(0.015, alpha * 2.1)));

  for (let i = 0; i < data.length; i += 4) {
    const v = (Math.random() * 255) | 0;
    data[i] = v;
    data[i + 1] = v;
    data[i + 2] = v;
    data[i + 3] = (Math.random() * maxByte) | 0;
  }

  ctx.putImageData(img, 0, 0);
  return tile.toDataURL();
}

function isInteractiveOrTextTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return Boolean(
    target.closest(
      "a, button, input, textarea, select, label, [data-no-fabric='true'], [data-hanging-card='true'], [data-signboard='true'], h1, h2, h3, p, span, img",
    ),
  );
}

/**
 * Static vector fallback rendered immediately on SSR/first paint
 * so LCP is untouched and prefers-reduced-motion sees an embossed static web.
 */
function StaticWebFallback({ visible }: { visible: boolean }) {
  return (
    <svg
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-700"
      style={{ opacity: visible ? 1 : 0 }}
    >
      {/* Embossed shadow pass in Slate at 30% */}
      <g
        fill="none"
        stroke="var(--color-slate)"
        strokeOpacity="0.06"
        strokeWidth="1"
        transform="translate(1 1)"
      >
        <line x1="1450" y1="-15" x2="860" y2="520" />
        <line x1="1450" y1="-15" x2="1040" y2="620" />
        <line x1="1450" y1="-15" x2="1260" y2="660" />
        <line x1="1450" y1="-15" x2="720" y2="310" />
        <line x1="590" y1="-15" x2="360" y2="410" />
        <line x1="590" y1="-15" x2="640" y2="480" />
        <line x1="590" y1="-15" x2="900" y2="390" />
        <line x1="-15" y1="35" x2="340" y2="360" />
        <line x1="-15" y1="35" x2="460" y2="180" />
        <path d="M 1180 80 Q 1240 160 1350 210" />
        <path d="M 980 150 Q 1120 270 1320 340" />
        <path d="M 430 160 Q 590 225 750 185" />
        <path d="M 160 120 Q 250 190 340 140" />
      </g>

      {/* Lit pass in Gloss at ~9% base visibility */}
      <g
        fill="none"
        stroke="var(--color-gloss)"
        strokeOpacity={FABRIC_WEB_CONFIG.baseVisibility}
        strokeWidth="1"
      >
        <line x1="1450" y1="-15" x2="860" y2="520" />
        <line x1="1450" y1="-15" x2="1040" y2="620" />
        <line x1="1450" y1="-15" x2="1260" y2="660" />
        <line x1="1450" y1="-15" x2="720" y2="310" />
        <line x1="590" y1="-15" x2="360" y2="410" />
        <line x1="590" y1="-15" x2="640" y2="480" />
        <line x1="590" y1="-15" x2="900" y2="390" />
        <line x1="-15" y1="35" x2="340" y2="360" />
        <line x1="-15" y1="35" x2="460" y2="180" />
        <path d="M 1180 80 Q 1240 160 1350 210" />
        <path d="M 980 150 Q 1120 270 1320 340" />
        <path d="M 430 160 Q 590 225 750 185" />
        <path d="M 160 120 Q 250 190 340 140" />
      </g>
    </svg>
  );
}

interface FabricWebProps {
  lightRef: React.RefObject<LightState>;
  reducedMotion: boolean;
  shakeCount: number;
}

export default function FabricWeb({
  lightRef,
  reducedMotion,
  shakeCount,
}: FabricWebProps) {
  const pathname = usePathname();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const grainRef = useRef<HTMLDivElement>(null);
  const simRef = useRef<WebSimulation | null>(null);

  const [canvasReady, setCanvasReady] = useState(false);
  const [fogVisible, setFogVisible] = useState(true);

  // Trigger web tremble when device shake fires
  useEffect(() => {
    if (shakeCount === 0 || reducedMotion) return;
    simRef.current?.tremble();
  }, [shakeCount, reducedMotion]);

  // Pre-rendered 512px monochrome grain tile shown at 256 CSS px (static avoids full-viewport repaint)
  useEffect(() => {
    const el = grainRef.current;
    if (!el) return;

    const tileUrl = buildMonoNoiseTile512(FABRIC_WEB_CONFIG.grainAlpha);
    if (tileUrl) {
      el.style.backgroundImage = `url(${tileUrl})`;
    }
  }, []);

  // Living Canvas 2D Verlet web mounted on idle after hydration
  useEffect(() => {
    if (reducedMotion || pathname !== "/") return;

    let cancelled = false;
    let rafId = 0;
    let cleanupListeners: (() => void) | null = null;
    let sim: WebSimulation | null = null;

    const startCanvas = () => {
      if (cancelled) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      let needsRedraw = true;
      let lastDrawnLightX = -999;
      let lastDrawnLightY = -999;

      let palette = readThemePalette();
      const observer = new MutationObserver(() => {
        palette = readThemePalette();
        needsRedraw = true;
      });
      observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["data-accent"],
      });

      const getHardwareMaxDpr = () => {
        const isCompactOrTouch =
          window.innerWidth < 1024 || navigator.maxTouchPoints > 0;
        if (isCompactOrTouch) return 1.5;
        return 2;
      };

      let width = window.innerWidth;
      let height = window.innerHeight;
      let qualityRung = 0; // 0: full, 1: no glow, 2: half nodes, 3: no fog, 4: lower DPR (>=1.5)
      let glowEnabled = true;
      let dprCapOverride: number | null = null;

      const computeDpr = () => {
        const raw = window.devicePixelRatio || 1;
        const maxDpr = dprCapOverride ?? getHardwareMaxDpr();
        return Math.max(1, Math.min(raw, maxDpr));
      };

      let dpr = computeDpr();

      const applyCanvasSize = (rebuildGraph: boolean) => {
        width = window.innerWidth;
        height = window.innerHeight;
        dpr = computeDpr();
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        if (rebuildGraph) {
          const isMobile = width < 768;
          const baseCount = isMobile ? 340 : 540;
          const targetCount =
            qualityRung >= 2 ? Math.round(baseCount * 0.5) : baseCount;
          sim = createWebSimulation(width, height, targetCount);
          simRef.current = sim;
        }
        needsRedraw = true;
      };

      applyCanvasSize(true);
      setCanvasReady(true);

      // Re-match resolution changes (moving window between 1x/2x/3x displays)
      let dprMedia: MediaQueryList | null = null;
      const watchDprChange = () => {
        dprMedia?.removeEventListener("change", onDprChange);
        dprMedia = window.matchMedia(
          `(resolution: ${window.devicePixelRatio}dppx)`,
        );
        dprMedia.addEventListener("change", onDprChange);
      };
      const onDprChange = () => {
        applyCanvasSize(false);
        watchDprChange();
      };
      watchDprChange();

      const onResize = () => applyCanvasSize(true);

      let isStretching = false;
      let stretchX = width * 0.5;
      let stretchY = height * 0.5;
      let downX = 0;
      let downY = 0;
      let downAt = 0;
      let downIsTouch = false;
      let lastPointerX = lightRef.current.lx * width;
      let lastPointerY = lightRef.current.ly * height;
      let pendingPluck = false;
      let pendingPluckX = lastPointerX;
      let pendingPluckY = lastPointerY;

      const glossLitIdx: number[] = [];
      const whiteLitIdx: number[] = [];
      const accentSoftIdx: number[] = [];
      const accentCoreIdx: number[] = [];
      const dewAmbIdx: number[] = [];
      const dewLitIdx: number[] = [];

      const onPointerDown = (e: PointerEvent) => {
        if (e.button !== 0 && e.pointerType === "mouse") return;
        if (isInteractiveOrTextTarget(e.target)) return;
        isStretching = true;
        stretchX = e.clientX;
        stretchY = e.clientY;
        downX = e.clientX;
        downY = e.clientY;
        downAt = performance.now();
        downIsTouch = e.pointerType === "touch";
        lastPointerX = e.clientX;
        lastPointerY = e.clientY;
        needsRedraw = true;
        webAudio.playWebGrab(e.clientX / (width || 1));
      };

      const onPointerMove = (e: PointerEvent) => {
        if (isStretching) {
          stretchX = e.clientX;
          stretchY = e.clientY;
        }
        pendingPluckX = e.clientX;
        pendingPluckY = e.clientY;
        pendingPluck = true;
      };

      const onPointerUp = (e: PointerEvent) => {
        if (!isStretching) return;
        isStretching = false;
        if (sim) {
          const releaseX = e.clientX || stretchX;
          const releaseY = e.clientY || stretchY;
          const dx = releaseX - downX;
          const dy = releaseY - downY;
          const moved = Math.sqrt(dx * dx + dy * dy);
          const elapsed = performance.now() - downAt;
          // Touch tap on empty background OR release after stretch -> Accent ripple
          if ((downIsTouch && moved < 10 && elapsed < 260) || moved >= 10 || elapsed >= 140) {
            sim.spawnRipple(releaseX, releaseY);
            needsRedraw = true;
            webAudio.playWebSnap(releaseX / (width || 1), moved >= 10 ? 1 : 0.72);
          }
        }
      };

      window.addEventListener("resize", onResize, { passive: true });
      window.addEventListener("pointerdown", onPointerDown, { passive: true });
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      window.addEventListener("pointerup", onPointerUp, { passive: true });
      window.addEventListener("pointercancel", onPointerUp, { passive: true });

      let lastTime = performance.now();
      let paused = document.hidden;
      const frameSamples: { t: number; dur: number }[] = [];

      const onVisibility = () => {
        paused = document.hidden;
        if (!paused) {
          lastTime = performance.now();
          frameSamples.length = 0;
          rafId = window.requestAnimationFrame(render);
        }
      };
      document.addEventListener("visibilitychange", onVisibility);

      cleanupListeners = () => {
        observer.disconnect();
        dprMedia?.removeEventListener("change", onDprChange);
        window.removeEventListener("resize", onResize);
        window.removeEventListener("pointerdown", onPointerDown);
        window.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("pointerup", onPointerUp);
        window.removeEventListener("pointercancel", onPointerUp);
        document.removeEventListener("visibilitychange", onVisibility);
      };

      const computeHeartbeatAt = (now: number, anchorDist: number): number => {
        const cycle = now % FABRIC_WEB_CONFIG.heartbeatEveryMs;
        const beatWindow = (beatOffsetMs: number) => {
          const wavePos = (cycle - beatOffsetMs) / 1450;
          if (wavePos < 0 || wavePos > 1.25) return 0;
          const distDelta = Math.abs(anchorDist - wavePos);
          if (distDelta > 0.24) return 0;
          return (1 - distDelta / 0.24) * 0.24;
        };
        return Math.max(beatWindow(0), beatWindow(350));
      };

      const render = (now: number) => {
        if (cancelled || paused) return;

        const frameStart = performance.now();
        const dt = Math.min(48, Math.max(4, now - lastTime));
        lastTime = now;

        const lightPxX = lightRef.current.lx * width;
        const lightPxY = lightRef.current.ly * height;

        if (sim) {
          if (pendingPluck) {
            pendingPluck = false;
            const vx = pendingPluckX - lastPointerX;
            const vy = pendingPluckY - lastPointerY;
            sim.pluck(
              pendingPluckX,
              pendingPluckY,
              vx,
              vy,
              FABRIC_WEB_CONFIG.pluckRadius,
            );
            const speedPx = Math.sqrt(vx * vx + vy * vy);
            if (speedPx > 6) {
              webAudio.playWebBrush(pendingPluckX / (width || 1), speedPx);
              needsRedraw = true;
            }
            lastPointerX = pendingPluckX;
            lastPointerY = pendingPluckY;
          }
          if (isStretching) {
            sim.stretchPull(stretchX, stretchY, 175, 0.22);
            needsRedraw = true;
          }
          const wasSimActive = sim.isActive();
          sim.step(dt / 16.6667);

          const heartbeatCycle = now % FABRIC_WEB_CONFIG.heartbeatEveryMs;
          const heartbeatActive = heartbeatCycle < 2000;
          const lightMoved =
            Math.abs(lightPxX - lastDrawnLightX) > 0.6 ||
            Math.abs(lightPxY - lastDrawnLightY) > 0.6;

          if (
            !needsRedraw &&
            !wasSimActive &&
            !sim.isActive() &&
            !heartbeatActive &&
            !lightMoved &&
            !isStretching
          ) {
            rafId = window.requestAnimationFrame(render);
            return;
          }

          needsRedraw = false;
          lastDrawnLightX = lightPxX;
          lastDrawnLightY = lightPxY;

          ctx.clearRect(0, 0, width, height);

          const nodes = sim.nodes;
          const strands = sim.strands;
          const torchR = FABRIC_WEB_CONFIG.torchRadius;
          const torchR2 = torchR * torchR;
          const baseAlpha = FABRIC_WEB_CONFIG.baseVisibility;

          // Embossed pair Pass 1: 1px Slate line below-right at 30%
          ctx.lineWidth = 1;
          ctx.strokeStyle = `rgba(${palette.slateRgb}, 0.3)`;
          ctx.beginPath();
          for (let i = 0; i < strands.length; i++) {
            const s = strands[i];
            const na = nodes[s.a];
            const nb = nodes[s.b];
            ctx.moveTo(na.x + 1, na.y + 1);
            ctx.lineTo(nb.x + 1, nb.y + 1);
          }
          ctx.stroke();

          // Embossed pair Pass 2a: Base 1px Gloss line above-left at ~9% visibility
          ctx.lineWidth = 1;
          ctx.strokeStyle = `rgba(${palette.glossRgb}, ${baseAlpha})`;
          ctx.beginPath();
          for (let i = 0; i < strands.length; i++) {
            const s = strands[i];
            const na = nodes[s.a];
            const nb = nodes[s.b];
            ctx.moveTo(na.x - 0.5, na.y - 0.5);
            ctx.lineTo(nb.x - 0.5, nb.y - 0.5);
          }
          ctx.stroke();

          // Embossed pair Pass 2b: Classify torch specular + heartbeat strands into batched buckets
          glossLitIdx.length = 0;
          whiteLitIdx.length = 0;
          accentSoftIdx.length = 0;
          accentCoreIdx.length = 0;

          for (let i = 0; i < strands.length; i++) {
            const s = strands[i];
            const na = nodes[s.a];
            const nb = nodes[s.b];
            const mx = (na.x + nb.x) * 0.5;
            const my = (na.y + nb.y) * 0.5;
            const dx = mx - lightPxX;
            const dy = my - lightPxY;
            const d2 = dx * dx + dy * dy;

            const heartbeat =
              s.kind === "radial"
                ? computeHeartbeatAt(now, (na.anchorDist + nb.anchorDist) * 0.5)
                : 0;

            const inTorch = d2 < torchR2;
            if (!inTorch && heartbeat <= 0.01) continue;

            const torchMix = inTorch ? Math.pow(1 - Math.sqrt(d2) / torchR, 1.45) : 0;

            if (torchMix > 0.5) {
              whiteLitIdx.push(i);
            } else if (torchMix > 0.05) {
              glossLitIdx.push(i);
            }

            const centerAccent =
              !palette.isGhostAccent && torchMix > 0.22
                ? (torchMix - 0.22) / 0.78
                : 0;
            const accentStrength = Math.max(centerAccent * 0.92, heartbeat * 1.18);

            if (accentStrength > 0.36) {
              accentCoreIdx.push(i);
            } else if (accentStrength > 0.015) {
              accentSoftIdx.push(i);
            }
          }

          if (glossLitIdx.length > 0) {
            ctx.lineWidth = 1;
            ctx.strokeStyle = `rgba(${palette.glossRgb}, 0.26)`;
            ctx.beginPath();
            for (let k = 0; k < glossLitIdx.length; k++) {
              const s = strands[glossLitIdx[k]];
              const na = nodes[s.a];
              const nb = nodes[s.b];
              ctx.moveTo(na.x - 0.5, na.y - 0.5);
              ctx.lineTo(nb.x - 0.5, nb.y - 0.5);
            }
            ctx.stroke();
          }

          if (whiteLitIdx.length > 0) {
            ctx.lineWidth = glowEnabled ? 1.2 : 1;
            ctx.strokeStyle = `rgba(${palette.whiteRgb}, 0.68)`;
            ctx.beginPath();
            for (let k = 0; k < whiteLitIdx.length; k++) {
              const s = strands[whiteLitIdx[k]];
              const na = nodes[s.a];
              const nb = nodes[s.b];
              ctx.moveTo(na.x - 0.5, na.y - 0.5);
              ctx.lineTo(nb.x - 0.5, nb.y - 0.5);
            }
            ctx.stroke();
          }

          if (accentSoftIdx.length > 0) {
            ctx.lineWidth = 1;
            ctx.strokeStyle = `rgba(${palette.accentRgb}, 0.38)`;
            ctx.beginPath();
            for (let k = 0; k < accentSoftIdx.length; k++) {
              const s = strands[accentSoftIdx[k]];
              const na = nodes[s.a];
              const nb = nodes[s.b];
              ctx.moveTo(na.x - 0.5, na.y - 0.5);
              ctx.lineTo(nb.x - 0.5, nb.y - 0.5);
            }
            ctx.stroke();
          }

          if (accentCoreIdx.length > 0) {
            ctx.lineWidth = glowEnabled ? 1.35 : 1;
            ctx.strokeStyle = `rgba(${palette.accentRgb}, 0.85)`;
            ctx.beginPath();
            for (let k = 0; k < accentCoreIdx.length; k++) {
              const s = strands[accentCoreIdx[k]];
              const na = nodes[s.a];
              const nb = nodes[s.b];
              ctx.moveTo(na.x - 0.5, na.y - 0.5);
              ctx.lineTo(nb.x - 0.5, nb.y - 0.5);
            }
            ctx.stroke();
          }

          // Dew dots batched into ambient vs torch-lit paths
          dewAmbIdx.length = 0;
          dewLitIdx.length = 0;
          for (let i = 0; i < nodes.length; i++) {
            const n = nodes[i];
            if (!n.isDew) continue;
            const dx = n.x - lightPxX;
            const dy = n.y - lightPxY;
            if (dx * dx + dy * dy < torchR2 * 0.55) {
              dewLitIdx.push(i);
            } else {
              dewAmbIdx.push(i);
            }
          }

          if (dewAmbIdx.length > 0) {
            ctx.fillStyle = `rgba(${palette.glossRgb}, ${(baseAlpha * 1.4).toFixed(3)})`;
            ctx.beginPath();
            for (let k = 0; k < dewAmbIdx.length; k++) {
              const n = nodes[dewAmbIdx[k]];
              ctx.moveTo(n.x + 1, n.y);
              ctx.arc(n.x, n.y, 1, 0, Math.PI * 2);
            }
            ctx.fill();
          }

          if (dewLitIdx.length > 0) {
            ctx.fillStyle = `rgba(${palette.whiteRgb}, 0.78)`;
            ctx.beginPath();
            for (let k = 0; k < dewLitIdx.length; k++) {
              const n = nodes[dewLitIdx[k]];
              ctx.moveTo(n.x + 1.55, n.y);
              ctx.arc(n.x, n.y, 1.55, 0, Math.PI * 2);
            }
            ctx.fill();
          }

          // Accent ripple rings from stretch release or touch tap
          for (let i = 0; i < sim.ripples.length; i++) {
            const r = sim.ripples[i];
            ctx.lineWidth = 1.2;
            ctx.strokeStyle = `rgba(${palette.accentRgb}, ${r.alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
            ctx.stroke();
          }
        }

        // 4-rung quality ladder: glow -> node count -> fog -> DPR (>= 1.5)
        const frameDur = performance.now() - frameStart;
        frameSamples.push({ t: now, dur: frameDur });
        while (frameSamples.length > 0 && now - frameSamples[0].t > 2000) {
          frameSamples.shift();
        }
        if (
          qualityRung < 4 &&
          frameSamples.length >= 45 &&
          now - frameSamples[0].t >= 1900
        ) {
          let sum = 0;
          for (let i = 0; i < frameSamples.length; i++) {
            sum += frameSamples[i].dur;
          }
          if (sum / frameSamples.length > 20) {
            qualityRung += 1;
            frameSamples.length = 0;
            if (qualityRung === 1) {
              glowEnabled = false;
            } else if (qualityRung === 2) {
              sim?.halveNodes();
            } else if (qualityRung === 3) {
              setFogVisible(false);
            } else if (qualityRung === 4) {
              const current = computeDpr();
              if (current > 1.5) {
                dprCapOverride = Math.max(1.5, Number((current * 0.75).toFixed(2)));
                applyCanvasSize(false);
              }
            }
          }
        }

        rafId = window.requestAnimationFrame(render);
      };

      rafId = window.requestAnimationFrame(render);
    };

    const ric = (
      window as Window & {
        requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
        cancelIdleCallback?: (id: number) => void;
      }
    ).requestIdleCallback;

    let idleHandle: number | undefined;
    let timeoutHandle: number | undefined;

    if (typeof ric === "function") {
      idleHandle = ric(startCanvas, { timeout: 600 });
    } else {
      timeoutHandle = window.setTimeout(startCanvas, 60);
    }

    return () => {
      cancelled = true;
      simRef.current = null;
      if (idleHandle !== undefined) {
        const cic = (
          window as Window & { cancelIdleCallback?: (id: number) => void }
        ).cancelIdleCallback;
        cic?.(idleHandle);
      }
      if (timeoutHandle !== undefined) {
        window.clearTimeout(timeoutHandle);
      }
      if (rafId) window.cancelAnimationFrame(rafId);
      cleanupListeners?.();
    };
  }, [lightRef, pathname, reducedMotion]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Layer 1: Tar fabric base + soft Raised lift behind portrait + Abyss edges */}
      <div className="fabric-canvas absolute inset-0" />

      {/* Layer 2: Stitches as White 4.5% in normal blend + static suit-red upper mesh accent (zero moving CSS mask repaint) */}
      <div className="fabric-weave absolute inset-0" />
      <div className="fabric-sheen absolute inset-0" />
      <div
        className="fabric-weave-lit absolute inset-0"
        style={{
          WebkitMaskImage:
            "radial-gradient(62% 58% at 62% 28%, rgba(0,0,0,0.88) 0%, transparent 78%)",
          maskImage:
            "radial-gradient(62% 58% at 62% 28%, rgba(0,0,0,0.88) 0%, transparent 78%)",
        }}
      />

      {/* Layer 3a: Immediate static vector fallback */}
      <StaticWebFallback visible={!canvasReady || reducedMotion} />

      {/* Layer 3b: Living Verlet Canvas 2D web */}
      {!reducedMotion && (
        <canvas
          ref={canvasRef}
          className="pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-700"
          style={{ opacity: canvasReady ? 1 : 0 }}
        />
      )}

      {/* Layer 4: Crimson suit specular torch (GPU-composited translation) */}
      <div
        className="pointer-events-none absolute top-0 left-0 h-[640px] w-[640px] will-change-transform"
        style={{
          transform:
            "translate3d(calc(var(--lx, 0.56) * 100vw - 320px), calc(var(--ly, 0.36) * 100vh - 320px), 0)",
          background:
            "radial-gradient(circle, rgba(225, 38, 45, 0.14) 0%, rgba(225, 38, 45, 0.055) 26%, rgba(225, 38, 45, 0.014) 56%, transparent 82%)",
        }}
      />

      {/* Layer 5: Subtle atmospheric mist without oversized offscreen transform churn */}
      {fogVisible && (
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(75% 60% at 24% 26%, rgba(138, 143, 152, 0.045) 0%, transparent 68%), radial-gradient(70% 55% at 78% 72%, rgba(225, 38, 45, 0.04) 0%, transparent 70%)",
          }}
        />
      )}

      {/* Layer 7: Abyss vignette + HD 512px monochrome grain shown at 256 CSS px */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(115% 105% at 50% 48%, transparent 48%, rgba(2, 2, 3, 0.72) 86%, rgba(2, 2, 3, 0.94) 100%)",
        }}
      />
      <div
        ref={grainRef}
        className="pointer-events-none absolute inset-0 bg-repeat"
        style={{ backgroundSize: "256px 256px" }}
      />
    </div>
  );
}
