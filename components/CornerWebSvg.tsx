import { useId } from "react";

export default function CornerWebSvg() {
  const uid = useId();
  const fadeId = `web-fade-${uid}`;
  const maskId = `web-mask-${uid}`;

  return (
    <svg
      viewBox="0 0 480 480"
      fill="none"
      aria-hidden="true"
      className="pointer-events-none select-none absolute top-0 right-0 z-0 w-[clamp(220px,33vw,500px)] h-auto opacity-80"
    >
      <defs>
        <radialGradient
          id={fadeId}
          cx="480"
          cy="0"
          r="460"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="var(--color-white)" stopOpacity="0.34" />
          <stop offset="45%" stopColor="var(--color-white)" stopOpacity="0.16" />
          <stop offset="82%" stopColor="var(--color-white)" stopOpacity="0.04" />
          <stop offset="100%" stopColor="var(--color-white)" stopOpacity="0" />
        </radialGradient>
        <mask id={maskId}>
          <rect width="480" height="480" fill={`url(#${fadeId})`} />
        </mask>
      </defs>

      <g mask={`url(#${maskId})`}>
        <g stroke="var(--color-gloss)" strokeWidth="1" strokeLinecap="round">
          <line x1="480" y1="0" x2="12" y2="28" />
          <line x1="480" y1="0" x2="46" y2="124" />
          <line x1="480" y1="0" x2="114" y2="220" />
          <line x1="480" y1="0" x2="202" y2="306" />
          <line x1="480" y1="0" x2="304" y2="380" />
          <line x1="480" y1="0" x2="402" y2="440" />
          <line x1="480" y1="0" x2="462" y2="472" />
        </g>

        <g stroke="var(--color-gloss)" strokeWidth="0.9" fill="none">
          <path d="M 396 5 Q 410 42 424 50 Q 444 62 476 78" />
          <path d="M 318 10 Q 340 72 360 92 Q 400 124 474 162" />
          <path d="M 228 15 Q 260 108 290 140 Q 348 196 472 252" />
          <path d="M 138 20 Q 180 144 220 192 Q 298 272 468 348" />
          <path d="M 52 25 Q 110 176 164 238 Q 262 346 462 442" />
        </g>

        <g fill="var(--color-gloss)" fillOpacity="0.8">
          <circle cx="360" cy="92" r="1.4" />
          <circle cx="290" cy="140" r="1.4" />
          <circle cx="220" cy="192" r="1.6" />
          <circle cx="164" cy="238" r="1.4" />
        </g>
      </g>
    </svg>
  );
}
