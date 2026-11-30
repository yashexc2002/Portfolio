/**
 * Architectural static SVG fallback matching the kinetic 3D sculpture.
 * Rendered when `prefers-reduced-motion: reduce` is active, during dynamic
 * chunk initialization, or if WebGL context creation is unavailable.
 */
export default function HeroSceneFallback() {
  return (
    <svg
      viewBox="0 0 400 400"
      className="w-full h-full select-none"
      fill="none"
      aria-hidden="true"
    >
      {/* Datum crosshairs */}
      <line x1="200" y1="24" x2="200" y2="376" stroke="#F2EFE9" strokeOpacity="0.08" strokeWidth="1" />
      <line x1="24" y1="200" x2="376" y2="200" stroke="#F2EFE9" strokeOpacity="0.08" strokeWidth="1" />

      {/* Outer architectural ring */}
      <ellipse
        cx="200"
        cy="200"
        rx="148"
        ry="104"
        transform="rotate(-22 200 200)"
        stroke="#F2EFE9"
        strokeOpacity="0.2"
        strokeWidth="1"
        strokeDasharray="4 4"
      />

      {/* Secondary metallic ring */}
      <ellipse
        cx="200"
        cy="200"
        rx="126"
        ry="126"
        stroke="#2A2A30"
        strokeWidth="3"
      />

      {/* Primary vermilion orbital ring */}
      <ellipse
        cx="200"
        cy="200"
        rx="112"
        ry="68"
        transform="rotate(28 200 200)"
        stroke="#E85D2A"
        strokeWidth="2.5"
      />

      {/* Architectural slab silhouette */}
      <polygon
        points="118,176 248,144 282,224 152,256"
        fill="#1A1A1E"
        stroke="#F2EFE9"
        strokeOpacity="0.22"
        strokeWidth="1"
      />

      {/* Accent slab silhouette */}
      <polygon
        points="166,118 214,132 234,274 186,260"
        fill="#141416"
        fillOpacity="0.88"
        stroke="#E85D2A"
        strokeOpacity="0.65"
        strokeWidth="1"
      />

      {/* Core node */}
      <circle cx="200" cy="200" r="6" fill="#E85D2A" />
      <circle cx="200" cy="200" r="14" stroke="#E85D2A" strokeOpacity="0.35" strokeWidth="1" />
    </svg>
  );
}
