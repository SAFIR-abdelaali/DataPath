"use client";
// linalg engine, 2-D view: vectors, transformed grid lines and curves on square axes, so that
// one unit is the same length horizontally and vertically.
import { Plot2D, useScales } from "../plot2d";
import { apply, type Mat2, type V2 } from "../../lib/math";

/** Plot2D padding is 52 px wide and 46 px tall, so this size gives a square 400 px data area. */
export function Plane({
  range,
  ticks = 8,
  ariaLabel,
  interactive,
  children,
}: {
  range: number;
  ticks?: number;
  ariaLabel: string;
  interactive?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-[30rem]">
      <Plot2D
        domain={{ x: [-range, range], y: [-range, range] }}
        width={452}
        height={446}
        ticks={ticks}
        ariaLabel={ariaLabel}
        interactive={interactive}
      >
        {children}
      </Plot2D>
    </div>
  );
}

export function VectorArrow({
  from = [0, 0],
  to,
  color,
  label,
  width = 2.5,
  dash,
}: {
  from?: V2;
  to: V2;
  color: string;
  label?: string;
  width?: number;
  dash?: string;
}) {
  const { sx, sy } = useScales();
  const x1 = sx(from[0]);
  const y1 = sy(from[1]);
  const x2 = sx(to[0]);
  const y2 = sy(to[1]);
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const length = Math.hypot(x2 - x1, y2 - y1);
  const head = 9;
  return (
    <g aria-hidden>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={width} strokeDasharray={dash} />
      {length > 10 && (
        <polygon
          points={`${x2},${y2} ${x2 - head * Math.cos(angle - 0.42)},${y2 - head * Math.sin(angle - 0.42)} ${x2 - head * Math.cos(angle + 0.42)},${y2 - head * Math.sin(angle + 0.42)}`}
          fill={color}
        />
      )}
      {label && (
        <text
          x={x2 + (Math.cos(angle) >= 0 ? 7 : -7)}
          y={y2 + (Math.sin(angle) > 0.2 ? 14 : -7)}
          textAnchor={Math.cos(angle) >= 0 ? "start" : "end"}
          className="fill-[var(--ink-primary)] text-[12px] font-semibold @max-md:text-[16px]"
        >
          {label}
        </text>
      )}
    </g>
  );
}

export function Path2D({
  points,
  color = "var(--ink-primary)",
  fill = "none",
  width = 2,
  dash,
  closed = false,
}: {
  points: V2[];
  color?: string;
  fill?: string;
  width?: number;
  dash?: string;
  closed?: boolean;
}) {
  const { sx, sy } = useScales();
  const d = points.map(([x, y], i) => `${i ? "L" : "M"}${sx(x).toFixed(1)},${sy(y).toFixed(1)}`).join("");
  return (
    <path
      d={closed ? `${d}Z` : d}
      fill={fill}
      stroke={color}
      strokeWidth={width}
      strokeDasharray={dash}
      aria-hidden
    />
  );
}

/** Images of the integer grid lines under the matrix m (lines stay straight under linear maps). */
export function MappedGrid({ m, extent = 6 }: { m: Mat2; extent?: number }) {
  const lines: [V2, V2][] = [];
  for (let k = -extent; k <= extent; k++) {
    lines.push([apply(m, [k, -extent]), apply(m, [k, extent])]);
    lines.push([apply(m, [-extent, k]), apply(m, [extent, k])]);
  }
  return (
    <g>
      {lines.map((l, i) => (
        <Path2D key={i} points={l} color="var(--series-1)" width={1} />
      ))}
    </g>
  );
}

/** Points on the image of the unit circle under m. */
export const circleImage = (m: Mat2, n = 120): V2[] =>
  Array.from({ length: n }, (_, i) => {
    const t = (2 * Math.PI * i) / n;
    return apply(m, [Math.cos(t), Math.sin(t)]);
  });
