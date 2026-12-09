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
            "radial-gradient(240px circle at calc(var(--lx, 0.5) * 100%) calc(var(--ly, 0.38) * 100%), rgba(0,0,0,0.88) 0%, transparent 74%)",
          maskImage:
            "radial-gradient(240px circle at calc(var(--lx, 0.5) * 100%) calc(var(--ly, 0.38) * 100%), rgba(0,0,0,0.88) 0%, transparent 74%)",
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
        <g fill="none" stroke="var(--color-gloss)" strokeOpacity="0.085" strokeWidth="1">
          <line x1="1450" y1="-10" x2="880" y2="510" />
          <line x1="1450" y1="-10" x2="1080" y2="620" />
          <line x1="1450" y1="-10" x2="760" y2="290" />
          <line x1="-10" y1="30" x2="350" y2="340" />
          <path d="M 1160 90 Q 1240 165 1360 215" />
          <path d="M 970 155 Q 1120 275 1310 345" />
        </g>
      </svg>

      {/* CSS-only Gloss wet specular torch */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(300px circle at calc(var(--lx, 0.5) * 100%) calc(var(--ly, 0.38) * 100%), rgba(233, 237, 243, 0.13) 0%, rgba(233, 237, 243, 0.05) 20%, rgba(233, 237, 243, 0.015) 56%, transparent 82%)",
        }}
      />

      {/* Neutral fog radial gradient + Abyss vignette + HD 512px grain */}
      <div
        className="fog-layer-a pointer-events-none absolute -top-1/4 -left-1/4 h-[145vh] w-[135vw]"
        style={{
          background:
            "radial-gradient(closest-side, rgba(138, 143, 152, 0.048) 0%, rgba(138, 143, 152, 0.018) 45%, transparent 76%)",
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
