"use client";

import { useEffect, useRef } from "react";
import { useLight } from "@/hooks/useLight";
import { buildMonoNoiseTile512 } from "@/components/background/FabricWeb";

export default function StaticFabricBackdrop() {
  const grainRef = useRef<HTMLDivElement>(null);

  // One light source drives the CSS-only torch via --lx / --ly on <html>
  useLight({ lerp: 0.14, idleAfterMs: 3200 });

  useEffect(() => {
    const el = grainRef.current;
    if (!el) return;
    const url = buildMonoNoiseTile512(0.04);
    if (url) {
      el.style.backgroundImage = `url(${url})`;
    }
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      <div className="fabric-canvas absolute inset-0" />
      <div className="fabric-weave absolute inset-0" />
      <div className="fabric-sheen absolute inset-0" />
      <div
        className="fabric-weave-lit absolute inset-0"
        style={{
          WebkitMaskImage:
            "radial-gradient(62% 58% at 62% 28%, rgba(0,0,0,0.84) 0%, transparent 78%)",
          maskImage:
            "radial-gradient(62% 58% at 62% 28%, rgba(0,0,0,0.84) 0%, transparent 78%)",
        }}
      />

      {/* Faint static organic web */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <g
          fill="none"
          stroke="var(--color-slate)"
          strokeOpacity="0.16"
          strokeWidth="1"
          transform="translate(1 1)"
        >
          <line x1="1450" y1="-10" x2="880" y2="510" />
          <line x1="1450" y1="-10" x2="1080" y2="620" />
          <line x1="1450" y1="-10" x2="760" y2="290" />
          <line x1="-10" y1="30" x2="350" y2="340" />
          <path d="M 1160 90 Q 1240 165 1360 215" />
          <path d="M 970 155 Q 1120 275 1310 345" />
        </g>
        <g fill="none" stroke="var(--accent)" strokeOpacity="0.16" strokeWidth="1">
          <line x1="1450" y1="-10" x2="880" y2="510" />
          <line x1="1450" y1="-10" x2="1080" y2="620" />
          <line x1="1450" y1="-10" x2="760" y2="290" />
          <line x1="-10" y1="30" x2="350" y2="340" />
          <path d="M 1160 90 Q 1240 165 1360 215" />
          <path d="M 970 155 Q 1120 275 1310 345" />
        </g>
      </svg>

      {/* CSS-only crimson suit specular torch */}
      <div
        className="pointer-events-none absolute top-0 left-0 h-[600px] w-[600px] will-change-transform"
        style={{
          transform:
            "translate3d(calc(var(--lx, 0.5) * 100vw - 300px), calc(var(--ly, 0.38) * 100vh - 300px), 0)",
          background:
            "radial-gradient(circle, rgba(225, 38, 45, 0.13) 0%, rgba(225, 38, 45, 0.05) 24%, rgba(225, 38, 45, 0.014) 56%, transparent 82%)",
        }}
      />

      {/* Ambient mist + Abyss vignette + HD 512px grain */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(75% 60% at 24% 26%, rgba(138, 143, 152, 0.042) 0%, transparent 68%)",
        }}
      />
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
