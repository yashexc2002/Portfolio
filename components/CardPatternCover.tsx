import { useId } from "react";
import Image from "next/image";

interface CardPatternCoverProps {
  slug: string;
  title: string;
  cover?: string;
}

function PatternArt({ slug }: { slug: string }) {
  const uid = useId();
  const bgId = `bg-${uid}`;
  const gridId = `grid-${uid}`;
  const grainId = `grain-${uid}`;
  const liftId = `lift-${uid}`;

  const renderSharedBackdrop = () => (
    <>
      <defs>
        <linearGradient id={bgId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--color-abyss)" />
          <stop offset="55%" stopColor="var(--color-raised)" />
          <stop offset="100%" stopColor="var(--color-abyss)" />
        </linearGradient>
        <pattern id={gridId} width="12" height="12" patternUnits="userSpaceOnUse">
          <path
            d="M 12 0 L 0 0 0 12"
            fill="none"
            stroke="var(--color-white)"
            strokeOpacity="0.045"
            strokeWidth="0.7"
          />
        </pattern>
        <radialGradient id={liftId} cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="var(--color-gloss)" stopOpacity="0.1" />
          <stop offset="65%" stopColor="var(--color-slate)" stopOpacity="0.05" />
          <stop offset="100%" stopColor="var(--color-abyss)" stopOpacity="0" />
        </radialGradient>
        <filter id={grainId} x="0%" y="0%" width="100%" height="100%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.85"
            numOctaves="2"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncA type="linear" slope="0.05" />
          </feComponentTransfer>
        </filter>
      </defs>
      <rect width="240" height="112" fill={`url(#${bgId})`} />
      <rect width="240" height="112" fill={`url(#${gridId})`} />
      <rect width="240" height="112" fill={`url(#${liftId})`} />
    </>
  );

  const renderGrainOverlay = () => (
    <rect width="240" height="112" filter={`url(#${grainId})`} opacity="0.9" />
  );

  switch (slug) {
    case "algo-arena":
      return (
        <svg viewBox="0 0 240 112" className="w-full h-full" aria-hidden="true">
          {renderSharedBackdrop()}

          <rect
            x="16"
            y="16"
            width="208"
            height="15"
            rx="3"
            fill="var(--color-tar)"
            fillOpacity="0.85"
            stroke="var(--color-white)"
            strokeOpacity="0.16"
            strokeWidth="0.9"
          />
          <rect x="20" y="20" width="134" height="7" rx="1.5" fill="var(--accent)" fillOpacity="0.82" />
          <rect x="157" y="20" width="48" height="7" rx="1.5" fill="var(--color-gloss)" fillOpacity="0.22" />

          <rect
            x="16"
            y="41"
            width="136"
            height="21"
            rx="3"
            fill="var(--color-raised)"
            fillOpacity="0.92"
            stroke="var(--color-white)"
            strokeOpacity="0.16"
            strokeWidth="0.9"
          />
          <rect
            x="23"
            y="46"
            width="11"
            height="11"
            rx="2"
            fill="var(--color-gloss)"
            fillOpacity="0.16"
            stroke="var(--color-white)"
            strokeOpacity="0.58"
            strokeWidth="0.9"
          />
          <path
            d="M25.5 51.5 L28 53.8 L32 49"
            stroke="var(--color-white)"
            strokeWidth="1.3"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect x="42" y="49" width="84" height="5" rx="1.5" fill="var(--color-white)" fillOpacity="0.6" />

          <rect
            x="16"
            y="70"
            width="136"
            height="21"
            rx="3"
            fill="var(--color-raised)"
            fillOpacity="0.72"
            stroke="var(--color-white)"
            strokeOpacity="0.12"
            strokeWidth="0.9"
          />
          <rect x="23" y="75" width="11" height="11" rx="2" fill="none" stroke="var(--color-white)" strokeOpacity="0.4" strokeWidth="0.9" />
          <rect x="42" y="78" width="66" height="5" rx="1.5" fill="var(--color-white)" fillOpacity="0.34" />

          <circle
            cx="196"
            cy="66"
            r="21"
            fill="var(--color-tar)"
            fillOpacity="0.85"
            stroke="var(--color-white)"
            strokeOpacity="0.16"
            strokeWidth="0.9"
          />
          <circle cx="196" cy="66" r="14" fill="none" stroke="var(--color-white)" strokeOpacity="0.18" strokeWidth="2.2" />
          <path d="M 196 52 A 14 14 0 1 1 183 72" fill="none" stroke="var(--accent)" strokeOpacity="0.88" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="196" cy="66" r="2.5" fill="var(--color-white)" fillOpacity="0.9" />
          {renderGrainOverlay()}
        </svg>
      );

    case "shopvilla":
      return (
        <svg viewBox="0 0 240 112" className="w-full h-full" aria-hidden="true">
          {renderSharedBackdrop()}

          <rect x="16" y="18" width="62" height="76" rx="3" fill="var(--color-tar)" fillOpacity="0.85" stroke="var(--color-white)" strokeOpacity="0.15" strokeWidth="0.9" />
          <rect x="22" y="24" width="50" height="36" rx="2" fill="var(--color-gloss)" fillOpacity="0.08" />
          <path d="M38 39 H56 L53 49 H41 Z" fill="none" stroke="var(--color-white)" strokeOpacity="0.68" strokeWidth="1.2" />
          <rect x="22" y="68" width="38" height="4" rx="1" fill="var(--color-white)" fillOpacity="0.6" />
          <rect x="22" y="78" width="24" height="4" rx="1" fill="var(--accent)" fillOpacity="0.8" />

          <rect x="89" y="14" width="62" height="84" rx="3" fill="var(--color-raised)" fillOpacity="0.95" stroke="var(--color-white)" strokeOpacity="0.25" strokeWidth="0.9" />
          <rect x="95" y="20" width="50" height="40" rx="2" fill="var(--color-gloss)" fillOpacity="0.12" />
          <circle cx="120" cy="40" r="10" fill="none" stroke="var(--color-white)" strokeOpacity="0.8" strokeWidth="1.2" />
          <circle cx="120" cy="40" r="3.2" fill="var(--accent)" fillOpacity="0.92" />
          <rect x="95" y="68" width="42" height="4" rx="1" fill="var(--color-white)" fillOpacity="0.76" />
          <rect x="95" y="78" width="28" height="4" rx="1" fill="var(--color-gloss)" fillOpacity="0.4" />

          <rect x="162" y="18" width="62" height="76" rx="3" fill="var(--color-tar)" fillOpacity="0.85" stroke="var(--color-white)" strokeOpacity="0.15" strokeWidth="0.9" />
          <rect x="168" y="24" width="50" height="36" rx="2" fill="var(--color-gloss)" fillOpacity="0.06" />
          <polygon points="193,31 203,49 183,49" fill="none" stroke="var(--color-white)" strokeOpacity="0.7" strokeWidth="1.2" />
          <rect x="168" y="68" width="36" height="4" rx="1" fill="var(--color-white)" fillOpacity="0.56" />
          <rect x="168" y="78" width="24" height="4" rx="1" fill="var(--color-white)" fillOpacity="0.28" />
          {renderGrainOverlay()}
        </svg>
      );

    case "reflex-game":
      return (
        <svg viewBox="0 0 240 112" className="w-full h-full" aria-hidden="true">
          {renderSharedBackdrop()}

          <line x1="20" y1="56" x2="220" y2="56" stroke="var(--color-white)" strokeOpacity="0.14" strokeWidth="0.8" />
          <line x1="120" y1="8" x2="120" y2="104" stroke="var(--color-white)" strokeOpacity="0.14" strokeWidth="0.8" />

          <circle cx="120" cy="56" r="42" fill="none" stroke="var(--color-white)" strokeOpacity="0.18" strokeWidth="0.9" strokeDasharray="3 4" />
          <circle cx="120" cy="56" r="29" fill="var(--color-tar)" fillOpacity="0.7" stroke="var(--color-white)" strokeOpacity="0.34" strokeWidth="1" />
          <circle cx="120" cy="56" r="16" fill="var(--accent)" fillOpacity="0.14" stroke="var(--accent)" strokeOpacity="0.88" strokeWidth="1.2" />
          <circle cx="120" cy="56" r="3.8" fill="var(--color-white)" fillOpacity="0.92" />

          <path d="M24 22 V14 H34 M216 22 V14 H206 M24 90 V98 H34 M216 90 V98 H206" stroke="var(--color-white)" strokeOpacity="0.3" strokeWidth="1" fill="none" />
          {renderGrainOverlay()}
        </svg>
      );

    case "air-juggler":
      return (
        <svg viewBox="0 0 240 112" className="w-full h-full" aria-hidden="true">
          {renderSharedBackdrop()}

          <path d="M28 90 Q120 4 212 90" stroke="var(--color-white)" strokeOpacity="0.24" strokeWidth="1.1" strokeDasharray="4 4" fill="none" />
          <path d="M54 74 Q120 22 186 74" stroke="var(--color-gloss)" strokeOpacity="0.46" strokeWidth="1.1" fill="none" />

          <circle cx="56" cy="70" r="12" fill="var(--color-tar)" fillOpacity="0.72" stroke="var(--color-white)" strokeOpacity="0.65" strokeWidth="1.1" />
          <circle cx="56" cy="70" r="3.5" fill="var(--color-white)" fillOpacity="0.88" />

          <circle cx="120" cy="35" r="16" fill="var(--color-tar)" fillOpacity="0.78" stroke="var(--accent)" strokeOpacity="0.88" strokeWidth="1.2" />
          <circle cx="120" cy="35" r="4.5" fill="var(--color-white)" fillOpacity="0.92" />

          <circle cx="184" cy="70" r="12" fill="var(--color-tar)" fillOpacity="0.72" stroke="var(--color-white)" strokeOpacity="0.48" strokeWidth="1.1" />
          <circle cx="184" cy="70" r="3.5" fill="var(--color-white)" fillOpacity="0.84" />

          <path d="M18 28 V14 H34 M206 14 H222 V28 M18 84 V98 H34 M206 98 H222 V84" stroke="var(--color-white)" strokeOpacity="0.34" strokeWidth="1" fill="none" />
          {renderGrainOverlay()}
        </svg>
      );

    case "all-projects":
      return (
        <svg viewBox="0 0 240 112" className="w-full h-full" aria-hidden="true">
          {renderSharedBackdrop()}

          <rect x="20" y="16" width="94" height="36" rx="3" fill="var(--color-tar)" fillOpacity="0.78" stroke="var(--color-white)" strokeOpacity="0.18" strokeWidth="0.9" />
          <rect x="126" y="16" width="94" height="36" rx="3" fill="var(--color-gloss)" fillOpacity="0.09" stroke="var(--color-white)" strokeOpacity="0.32" strokeWidth="0.9" />
          <rect x="20" y="60" width="94" height="36" rx="3" fill="var(--color-raised)" fillOpacity="0.92" stroke="var(--accent)" strokeOpacity="0.58" strokeWidth="0.9" />
          <rect x="126" y="60" width="94" height="36" rx="3" fill="var(--color-tar)" fillOpacity="0.78" stroke="var(--color-white)" strokeOpacity="0.18" strokeWidth="0.9" />

          <rect x="30" y="30" width="44" height="4.5" rx="1" fill="var(--color-white)" fillOpacity="0.65" />
          <circle cx="100" cy="34" r="2.5" fill="var(--color-white)" fillOpacity="0.58" />
          <rect x="136" y="30" width="52" height="4.5" rx="1" fill="var(--color-white)" fillOpacity="0.78" />
          <rect x="30" y="75" width="54" height="4.5" rx="1" fill="var(--color-white)" fillOpacity="0.72" />
          <rect x="136" y="75" width="42" height="4.5" rx="1" fill="var(--color-white)" fillOpacity="0.54" />
          {renderGrainOverlay()}
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 240 112" className="w-full h-full" aria-hidden="true">
          {renderSharedBackdrop()}

          <rect
            x="24"
            y="18"
            width="192"
            height="76"
            rx="3"
            fill="var(--color-tar)"
            fillOpacity="0.82"
            stroke="var(--color-white)"
            strokeOpacity="0.18"
            strokeWidth="0.9"
          />
          <rect x="38" y="34" width="13" height="13" rx="2" fill="var(--color-gloss)" fillOpacity="0.14" stroke="var(--accent)" strokeOpacity="0.85" strokeWidth="0.9" />
          <path d="M41.5 40.5 L43.8 42.8 L48 38" stroke="var(--color-white)" strokeWidth="1.3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="60" y="38" width="128" height="5" rx="1" fill="var(--color-white)" fillOpacity="0.7" />
          <rect x="38" y="60" width="13" height="13" rx="2" fill="none" stroke="var(--color-white)" strokeOpacity="0.4" strokeWidth="0.9" />
          <rect x="60" y="64" width="96" height="5" rx="1" fill="var(--color-white)" fillOpacity="0.4" />
          {renderGrainOverlay()}
        </svg>
      );
  }
}

export default function CardPatternCover({
  slug,
  title,
  cover,
}: CardPatternCoverProps) {
  if (cover) {
    return (
      <div className="relative h-full w-full overflow-hidden">
        <Image
          src={cover}
          alt={`${title} preview`}
          fill
          quality={90}
          sizes="(max-width: 768px) 220px, 240px"
          className="object-cover"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-abyss/70 via-transparent to-gloss/[0.06]"
        />
      </div>
    );
  }

  return <PatternArt slug={slug} />;
}
