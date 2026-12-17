import { cn } from "@/lib/utils";
import type { TrackIdT } from "@/lib/content/paths";

/**
 * Decorative track personality. Data Scientist: scatter, density contours and a fitted curve.
 * Data Engineer: a node graph with lanes. Foundations: a coordinate frame.
 */
export function TrackMotif({ track, className }: { track: TrackIdT; className?: string }) {
  const color = { foundations: "text-fnd", "data-scientist": "text-ds", "data-engineer": "text-de" }[track];
  return (
    <svg
      viewBox="0 0 240 140"
      aria-hidden
      className={cn("motif h-auto w-full", color, className)}
      fill="none"
    >
      {track === "data-scientist" && (
        <g stroke="currentColor">
          {[1, 0.68, 0.38].map((k) => (
            <ellipse
              key={k}
              cx="150"
              cy="62"
              rx={74 * k}
              ry={40 * k}
              transform="rotate(-24 150 62)"
              strokeOpacity={0.25 + (1 - k) * 0.4}
            />
          ))}
          <path d="M14 124 C 60 118, 82 96, 112 82 S 176 40, 226 20" strokeWidth="2" />
          {[
            [30, 112],
            [48, 124],
            [62, 98],
            [84, 106],
            [98, 80],
            [120, 90],
            [128, 62],
            [146, 74],
            [158, 48],
            [176, 58],
            [188, 30],
            [208, 40],
            [214, 16],
          ].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="3" fill="currentColor" stroke="none" />
          ))}
        </g>
      )}
      {track === "data-engineer" && (
        <g stroke="currentColor">
          <path
            d="M34 30 H76 C 96 30, 96 70, 116 70 H128 M34 110 H76 C 96 110, 96 70, 116 70 M148 70 H162 C 180 70, 180 36, 198 36 M162 70 C 180 70, 180 104, 198 104"
            strokeOpacity="0.7"
            strokeWidth="1.5"
          />
          {[
            [24, 30],
            [24, 110],
            [138, 70],
            [208, 36],
            [208, 104],
          ].map(([x, y]) => (
            <rect key={`${x}-${y}`} x={x! - 10} y={y! - 10} width="20" height="20" rx="5" strokeWidth="1.5" />
          ))}
          {[
            [52, 30],
            [92, 52],
            [64, 110],
            [172, 56],
            [186, 100],
          ].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="3" fill="currentColor" stroke="none" />
          ))}
        </g>
      )}
      {track === "foundations" && (
        <g stroke="currentColor">
          {[30, 60, 90, 120, 150, 180, 210].map((x) => (
            <line key={x} x1={x} y1="12" x2={x} y2="128" strokeOpacity="0.15" />
          ))}
          {[24, 50, 76, 102].map((y) => (
            <line key={y} x1="16" y1={y} x2="224" y2={y} strokeOpacity="0.15" />
          ))}
          <path d="M30 128 V12 M16 102 H224" strokeOpacity="0.7" />
          <path d="M30 102 L150 50" strokeWidth="2" />
          <path d="M150 50 L142 52 M150 50 L146 57" strokeWidth="2" />
          <path d="M30 102 L90 102 L150 50" strokeDasharray="3 4" strokeOpacity="0.6" />
        </g>
      )}
    </svg>
  );
}
