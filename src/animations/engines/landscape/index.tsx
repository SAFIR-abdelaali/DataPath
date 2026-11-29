"use client";
// landscape engine: a banded contour view of a function of two variables, drawn inside Plot2D.
import { useMemo } from "react";
import { useScales } from "../plot2d";

/**
 * Height bands: the higher the value, the more saturated the cell, so minima sit closest to
 * the background. Bands are spaced on a square-root scale to keep detail near the minimum.
 */
export function Contours({
  f,
  bands = 11,
  res = 56,
}: {
  f: (x: number, y: number) => number;
  bands?: number;
  res?: number;
}) {
  const { sx, sy, domain } = useScales();
  const grid = useMemo(() => {
    const dx = (domain.x[1] - domain.x[0]) / res;
    const dy = (domain.y[1] - domain.y[0]) / res;
    const cells: { x: number; y: number; v: number }[] = [];
    for (let i = 0; i < res; i++)
      for (let j = 0; j < res; j++) {
        const x = domain.x[0] + (i + 0.5) * dx;
        const y = domain.y[0] + (j + 0.5) * dy;
        cells.push({ x, y, v: f(x, y) });
      }
    const min = Math.min(...cells.map((c) => c.v));
    const max = Math.max(...cells.map((c) => c.v));
    return {
      dx,
      dy,
      cells: cells.map((c) => ({
        ...c,
        band: Math.min(bands - 1, Math.floor(Math.sqrt((c.v - min) / (max - min || 1)) * bands)),
      })),
    };
  }, [f, bands, res, domain]);
  const w = Math.abs(sx(domain.x[0] + grid.dx) - sx(domain.x[0])) + 0.6;
  const h = Math.abs(sy(domain.y[0] + grid.dy) - sy(domain.y[0])) + 0.6;
  return (
    <g aria-hidden shapeRendering="crispEdges">
      {grid.cells.map((c, i) => (
        <rect
          key={i}
          x={sx(c.x) - w / 2}
          y={sy(c.y) - h / 2}
          width={w}
          height={h}
          fill={`color-mix(in oklab, var(--series-1) ${Math.round(4 + (c.band / bands) * 62)}%, var(--surface-1))`}
        />
      ))}
    </g>
  );
}

/** A path of visited points with a dot per step and the last position emphasised. */
export function Trail({ points }: { points: [number, number][] }) {
  const { sx, sy } = useScales();
  const d = points.map(([x, y], i) => `${i ? "L" : "M"}${sx(x)},${sy(y)}`).join("");
  const last = points[points.length - 1]!;
  return (
    <g aria-hidden>
      <path d={d} fill="none" stroke="var(--ink-primary)" strokeWidth={2} strokeLinejoin="round" />
      {points.slice(1, -1).map(([x, y], i) => (
        <circle key={i} cx={sx(x)} cy={sy(y)} r={2.5} fill="var(--ink-primary)" />
      ))}
      <circle
        cx={sx(last[0])}
        cy={sy(last[1])}
        r={6}
        fill="var(--series-2)"
        stroke="var(--surface-1)"
        strokeWidth={2}
      />
    </g>
  );
}

/** Arrow from a point in a direction given in data units. */
export function Arrow({ from, by }: { from: [number, number]; by: [number, number] }) {
  const { sx, sy } = useScales();
  const x1 = sx(from[0]);
  const y1 = sy(from[1]);
  let x2 = sx(from[0] + by[0]);
  let y2 = sy(from[1] + by[1]);
  const len = Math.hypot(x2 - x1, y2 - y1);
  if (len < 4) return null;
  const max = 90;
  if (len > max) {
    x2 = x1 + ((x2 - x1) * max) / len;
    y2 = y1 + ((y2 - y1) * max) / len;
  }
  const a = Math.atan2(y2 - y1, x2 - x1);
  const head = 8;
  return (
    <g aria-hidden>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--accent)" strokeWidth={2.5} />
      <polygon
        points={`${x2},${y2} ${x2 - head * Math.cos(a - 0.45)},${y2 - head * Math.sin(a - 0.45)} ${x2 - head * Math.cos(a + 0.45)},${y2 - head * Math.sin(a + 0.45)}`}
        fill="var(--accent)"
      />
    </g>
  );
}
