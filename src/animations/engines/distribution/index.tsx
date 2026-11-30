"use client";
// distribution engine: histograms, probability masses, shaded areas and reference lines drawn
// inside a Plot2D. Highlighted marks differ by outline as well as color.
import { useScales } from "../plot2d";

export { niceMax } from "../../lib/stats";

export interface Bar {
  x0: number;
  x1: number;
  y: number;
  /** Highlighted bars are filled with the accent color and outlined. */
  marked?: boolean;
}

export function Bars({
  bars,
  color = "var(--series-1)",
  markedColor = "var(--series-2)",
  opacity = 0.7,
  gap = 1,
}: {
  bars: Bar[];
  color?: string;
  markedColor?: string;
  opacity?: number;
  /** Pixels removed between neighbouring bars. */
  gap?: number;
}) {
  const { sx, sy } = useScales();
  const base = sy(0);
  return (
    <g aria-hidden>
      {bars.map((b, i) => {
        const left = sx(b.x0);
        const width = Math.max(0.5, sx(b.x1) - left - gap);
        // negative values hang below the zero line
        const end = sy(b.y);
        return (
          <rect
            key={i}
            x={left + gap / 2}
            y={Math.min(base, end)}
            width={width}
            height={Math.abs(base - end)}
            fill={b.marked ? markedColor : color}
            fillOpacity={b.marked ? 0.9 : opacity}
            stroke={b.marked ? "var(--ink-primary)" : "none"}
            strokeWidth={b.marked ? 1 : 0}
          />
        );
      })}
    </g>
  );
}

/** Probability masses as bars of fixed width centred on whole values. */
export const massBars = (
  pmf: (k: number) => number,
  from: number,
  to: number,
  marked?: (k: number) => boolean,
  width = 0.7,
): Bar[] =>
  Array.from({ length: to - from + 1 }, (_, i) => {
    const k = from + i;
    return { x0: k - width / 2, x1: k + width / 2, y: pmf(k), marked: marked?.(k) };
  });

/** The region between y = 0 and y = f(x) for x in [from, to], clipped to the plot. */
export function AreaUnder({
  f,
  from,
  to,
  color = "var(--series-1)",
  opacity = 0.3,
  samples = 120,
}: {
  f: (x: number) => number;
  from: number;
  to: number;
  color?: string;
  opacity?: number;
  samples?: number;
}) {
  const { sx, sy, domain } = useScales();
  const lo = Math.max(domain.x[0], from);
  const hi = Math.min(domain.x[1], to);
  if (!(hi > lo)) return null;
  const top = domain.y[1] * 2;
  let d = `M${sx(lo).toFixed(1)},${sy(0).toFixed(1)}`;
  for (let i = 0; i <= samples; i++) {
    const x = lo + ((hi - lo) * i) / samples;
    const y = Math.min(top, Math.max(0, f(x)));
    d += `L${sx(x).toFixed(1)},${sy(Number.isFinite(y) ? y : 0).toFixed(1)}`;
  }
  d += `L${sx(hi).toFixed(1)},${sy(0).toFixed(1)}Z`;
  return <path d={d} fill={color} fillOpacity={opacity} aria-hidden />;
}

/** A vertical reference line with an optional label near the top. */
export function VLine({
  x,
  color = "var(--ink-primary)",
  dash,
  width = 2,
  label,
  row = 0,
}: {
  x: number;
  color?: string;
  dash?: string;
  width?: number;
  label?: string;
  /** Stacks labels of nearby lines on separate rows. */
  row?: number;
}) {
  const { sx, pad, H, W } = useScales();
  const px = sx(x);
  if (px < pad.l - 0.5 || px > W - pad.r + 0.5) return null;
  const flip = px > W * 0.7;
  return (
    <g aria-hidden>
      <line
        x1={px}
        x2={px}
        y1={pad.t}
        y2={H - pad.b}
        stroke={color}
        strokeWidth={width}
        strokeDasharray={dash}
      />
      {label && (
        <text
          x={px + (flip ? -5 : 5)}
          y={pad.t + 12 + row * 15}
          textAnchor={flip ? "end" : "start"}
          className="fill-[var(--ink-primary)] text-[11px] @max-md:text-[16px]"
        >
          {label}
        </text>
      )}
    </g>
  );
}

/** A straight segment in data coordinates. */
export function Segment({
  from,
  to,
  color = "var(--ink-primary)",
  width = 2,
  dash,
  opacity = 1,
}: {
  from: [number, number];
  to: [number, number];
  color?: string;
  width?: number;
  dash?: string;
  opacity?: number;
}) {
  const { sx, sy } = useScales();
  return (
    <line
      x1={sx(from[0])}
      y1={sy(from[1])}
      x2={sx(to[0])}
      y2={sy(to[1])}
      stroke={color}
      strokeWidth={width}
      strokeDasharray={dash}
      opacity={opacity}
      aria-hidden
    />
  );
}

/** A polyline through data points. */
export function Series({
  points,
  color = "var(--series-1)",
  width = 2,
  dash,
  opacity = 1,
}: {
  points: [number, number][];
  color?: string;
  width?: number;
  dash?: string;
  opacity?: number;
}) {
  const { sx, sy } = useScales();
  const d = points.map(([x, y], i) => `${i ? "L" : "M"}${sx(x).toFixed(1)},${sy(y).toFixed(1)}`).join("");
  return (
    <path
      d={d}
      fill="none"
      stroke={color}
      strokeWidth={width}
      strokeDasharray={dash}
      strokeLinejoin="round"
      opacity={opacity}
      aria-hidden
    />
  );
}

/** Dot plot: one dot per value, stacked within bins of width `bin`. */
export function Dots({
  values,
  bin,
  y0,
  step,
  marked,
  r = 5,
}: {
  values: number[];
  bin: number;
  y0: number;
  step: number;
  marked?: (value: number, index: number) => boolean;
  r?: number;
}) {
  const { sx, sy } = useScales();
  const placed = values.map((v, i) => {
    const key = Math.round(v / bin);
    const below = values.slice(0, i).filter((u) => Math.round(u / bin) === key).length;
    return { v, i, level: below };
  });
  return (
    <g aria-hidden>
      {placed.map(({ v, i, level }) => {
        const on = marked?.(v, i);
        const cx = sx(v);
        const cy = sy(y0 + level * step);
        return on ? (
          <rect
            key={i}
            x={cx - r}
            y={cy - r}
            width={2 * r}
            height={2 * r}
            fill="var(--series-2)"
            stroke="var(--ink-primary)"
          />
        ) : (
          <circle key={i} cx={cx} cy={cy} r={r} fill="var(--series-1)" stroke="var(--surface-1)" />
        );
      })}
    </g>
  );
}
