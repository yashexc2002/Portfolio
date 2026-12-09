import { useId } from "react";

export default function SkylineSvg() {
  const uid = useId();
  const hazeId = `sky-haze-${uid}`;
  const mistId = `sky-mist-${uid}`;

  return (
    <svg
      viewBox="0 0 1440 140"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="pointer-events-none select-none w-full h-[var(--skyline-h)] block"
    >
      <defs>
        {/* Faint neutral grey haze behind the Abyss skyline */}
        <linearGradient id={hazeId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--color-fog)" stopOpacity="0" />
          <stop offset="56%" stopColor="var(--color-fog)" stopOpacity="0.12" />
          <stop offset="100%" stopColor="var(--color-tar)" stopOpacity="0.34" />
        </linearGradient>
        {/* Low neutral mist rising from the skyline base */}
        <linearGradient id={mistId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--color-fog)" stopOpacity="0" />
          <stop offset="65%" stopColor="var(--color-slate)" stopOpacity="0.12" />
          <stop offset="100%" stopColor="var(--color-abyss)" stopOpacity="0.94" />
        </linearGradient>
      </defs>

      {/* Neutral grey horizon haze */}
      <rect x="0" y="10" width="1440" height="130" fill={`url(#${hazeId})`} />

      {/* Distant skyline layer */}
      <path
        d="M0 140 V82 H42 V58 H88 V76 H134 V44 H188 V80 H244 V58 H298 V84 H348 V34 H378 V20 H384 V34 H410 V74 H464 V50 H518 V82 H580 V38 H632 V76 H686 V54 H746 V82 H804 V32 H850 V72 H914 V46 H970 V84 H1032 V36 H1090 V76 H1150 V52 H1208 V78 H1266 V28 H1318 V74 H1376 V48 H1440 V140 Z"
        fill="var(--color-abyss)"
        fillOpacity="0.76"
      />

      {/* Main skyline silhouette in Abyss with faint Slate top rim */}
      <path
        d="M0 140 V96 H58 V68 H112 V100 H164 V62 H196 V44 H214 V62 H240 V96 H310 V70 H366 V94 H420 V54 H480 V98 H546 V64 H600 V92 H668 V48 H690 V34 H695 V48 H724 V94 H788 V68 H844 V98 H908 V56 H960 V94 H1018 V70 H1074 V96 H1138 V50 H1192 V90 H1254 V64 H1314 V94 H1370 V68 H1440 V140 Z"
        fill="var(--color-abyss)"
        stroke="var(--color-slate)"
        strokeOpacity="0.42"
        strokeWidth="1"
        vectorEffect="non-scaling-stroke"
      />

      {/* Water tower silhouette detail */}
      <g
        fill="var(--color-abyss)"
        stroke="var(--color-slate)"
        strokeOpacity="0.36"
        strokeWidth="0.9"
        vectorEffect="non-scaling-stroke"
      >
        <line x1="1046" y1="36" x2="1050" y2="21" />
        <line x1="1068" y1="36" x2="1064" y2="21" />
        <rect x="1044" y="11" width="26" height="11" rx="1" />
        <polygon points="1042,11 1057,5 1072,11" />
      </g>

      {/* Tiny White windows at 35% */}
      <g fill="var(--color-white)" fillOpacity="0.35">
        <rect x="74" y="80" width="3" height="4" />
        <rect x="180" y="72" width="3" height="4" />
        <rect x="438" y="66" width="3" height="4" />
        <rect x="684" y="60" width="3" height="4" />
        <rect x="924" y="68" width="3" height="4" />
        <rect x="1156" y="62" width="3" height="4" />
        <rect x="1272" y="74" width="3" height="4" />
      </g>
      <rect
        x="198"
        y="74"
        width="3"
        height="4"
        fill="var(--color-white)"
        className="skyline-window-flicker-a"
      />
      <rect
        x="698"
        y="62"
        width="3"
        height="4"
        fill="var(--color-white)"
        className="skyline-window-flicker-b"
      />
      <rect
        x="1034"
        y="80"
        width="3"
        height="4"
        fill="var(--color-white)"
        className="skyline-window-flicker-a"
      />

      {/* Base mist */}
      <rect x="0" y="96" width="1440" height="44" fill={`url(#${mistId})`} />
    </svg>
  );
}
