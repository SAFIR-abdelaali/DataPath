import { rng, normal } from "@/animations/lib/data";
import { H, MODEL, PLOT, SOURCES, TRANSFORM, W, toPx, truth } from "./hero-model";

const r = rng(14);
const DOTS = Array.from({ length: 44 }, () => {
  const x = 0.04 + r() * 0.92;
  return toPx({ x, y: Math.min(0.97, Math.max(0.03, truth(x) + normal(r) * 0.08)) });
});

/** Static frame of the hero: shown before the canvas loads and under reduced motion. */
export function HeroPoster() {
  const a = toPx({ x: 0, y: truth(0) });
  const b = toPx({ x: 1, y: truth(1) });
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="block h-full w-full" aria-hidden>
      <g fill="none" stroke="var(--track-de)" strokeOpacity="0.45" strokeWidth="1.5">
        {SOURCES.map((s) => (
          <path
            key={s.label}
            d={`M${s.x},${s.y} C${(s.x + TRANSFORM.x) / 2},${s.y} ${(s.x + TRANSFORM.x) / 2},${TRANSFORM.y} ${TRANSFORM.x},${TRANSFORM.y}`}
          />
        ))}
        <path d={`M${TRANSFORM.x},${TRANSFORM.y} H${MODEL.x} H${PLOT.x0}`} />
      </g>
      {[...SOURCES, TRANSFORM, MODEL].map((n) => (
        <g key={n.label}>
          <rect
            x={n.x - 13}
            y={n.y - 13}
            width="26"
            height="26"
            rx="7"
            fill="var(--surface-2)"
            stroke="var(--track-de)"
          />
          <text x={n.x} y={n.y + 30} textAnchor="middle" fontSize="11" fill="var(--ink-muted)">
            {n.label}
          </text>
        </g>
      ))}
      <path d={`M${PLOT.x0},${PLOT.y0} V${PLOT.y1} H${PLOT.x1}`} fill="none" stroke="var(--line-axis)" />
      {DOTS.map((d, i) => (
        <circle key={i} cx={d.x} cy={d.y} r="3.5" fill="var(--track-ds)" />
      ))}
      <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="var(--accent)" strokeWidth="2.5" />
    </svg>
  );
}
