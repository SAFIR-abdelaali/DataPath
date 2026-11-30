"use client";
// plot2d engine: a 2-D data canvas for scatter plots, decision regions, fitted lines and
// draggable handles. Follows the dataviz mark specs: 2px lines, ≥8px markers, recessive
// grid/axes, class identity by shape AND color, legend for ≥2 series, text in ink tokens.
import { createContext, useCallback, useContext, useId, useMemo, useRef } from "react";

export type Domain = { x: [number, number]; y: [number, number] };
type Scales = {
  sx: (v: number) => number;
  sy: (v: number) => number;
  ix: (px: number) => number;
  iy: (px: number) => number;
  W: number;
  H: number;
  pad: { l: number; r: number; t: number; b: number };
  domain: Domain;
};
const Ctx = createContext<Scales | null>(null);
export const useScales = () => {
  const s = useContext(Ctx);
  if (!s) throw new Error("plot2d components must be inside <Plot2D>");
  return s;
};

/** Class colors: categorical slots 1 and 2, in fixed order. */
export const CLASS_COLOR = ["var(--series-1)", "var(--series-2)"] as const;
export const CLASS_NAME = ["Class A", "Class B"] as const;

export function Plot2D({
  domain = { x: [0, 1], y: [0, 1] },
  width = 560,
  height = 400,
  xLabel,
  yLabel,
  ticks = 5,
  xTicks,
  yTicks,
  children,
  ariaLabel,
  onPointerDown,
  interactive = false,
}: {
  domain?: Domain;
  width?: number;
  height?: number;
  xLabel?: string;
  yLabel?: string;
  ticks?: number;
  /** Explicit x tick positions, for axes whose ends are not themselves meaningful values. */
  xTicks?: number[];
  /** Explicit y tick positions; an empty list hides a scale that carries no meaning. */
  yTicks?: number[];
  children: React.ReactNode;
  ariaLabel: string;
  onPointerDown?: (data: { x: number; y: number }) => void;
  /** Set when the plot contains focusable handles: it is then a group, not an image. */
  interactive?: boolean;
}) {
  const pad = { l: 40, r: 12, t: 12, b: 34 };
  const svgRef = useRef<SVGSVGElement>(null);
  const clipId = `clip-${useId().replace(/:/g, "")}`;
  const scales = useMemo<Scales>(() => {
    const [x0, x1] = domain.x;
    const [y0, y1] = domain.y;
    const iw = width - pad.l - pad.r;
    const ih = height - pad.t - pad.b;
    return {
      sx: (v) => pad.l + ((v - x0) / (x1 - x0)) * iw,
      sy: (v) => pad.t + ih - ((v - y0) / (y1 - y0)) * ih,
      ix: (px) => x0 + ((px - pad.l) / iw) * (x1 - x0),
      iy: (py) => y0 + ((pad.t + ih - py) / ih) * (y1 - y0),
      W: width,
      H: height,
      pad,
      domain,
    };
    // pad is constant
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [domain.x[0], domain.x[1], domain.y[0], domain.y[1], width, height]);

  const handleDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!onPointerDown || !svgRef.current) return;
    const p = toSvg(svgRef.current, e);
    onPointerDown({ x: scales.ix(p.x), y: scales.iy(p.y) });
  };

  const tx =
    xTicks ??
    Array.from({ length: ticks + 1 }, (_, i) => domain.x[0] + ((domain.x[1] - domain.x[0]) * i) / ticks);
  const ty =
    yTicks ??
    Array.from({ length: ticks + 1 }, (_, i) => domain.y[0] + ((domain.y[1] - domain.y[0]) * i) / ticks);
  // tick precision follows the step size so small ranges (e.g. MSE 0–0.05) stay readable
  const decimals = (lo: number, hi: number) => {
    const base = Math.max(0, Math.min(3, Math.ceil(-Math.log10((hi - lo) / ticks))));
    // use more digits when rounding would mislabel a tick, e.g. a step of 0.25
    for (let d = base; d <= 3; d++) {
      const exact = Array.from({ length: ticks + 1 }, (_, i) => (lo + ((hi - lo) * i) / ticks) * 10 ** d);
      if (exact.every((v) => Math.abs(v - Math.round(v)) < 1e-6)) return d;
    }
    return base;
  };
  const label = (v: number, d: number) => (Number(v.toFixed(d)) || 0).toFixed(d);
  const dx = xTicks
    ? Math.max(0, ...xTicks.map((v) => (String(v).split(".")[1] ?? "").length))
    : decimals(domain.x[0], domain.x[1]);
  const dy = decimals(domain.y[0], domain.y[1]);

  return (
    <Ctx.Provider value={scales}>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${width} ${height}`}
        className="block h-auto w-full touch-none select-none"
        role={interactive ? "group" : "img"}
        aria-label={ariaLabel}
        onPointerDown={handleDown}
      >
        <g aria-hidden>
          {tx.map((v) => (
            <line
              key={`gx${v}`}
              x1={scales.sx(v)}
              x2={scales.sx(v)}
              y1={pad.t}
              y2={height - pad.b}
              stroke="var(--line-grid)"
            />
          ))}
          {ty.map((v) => (
            <line
              key={`gy${v}`}
              y1={scales.sy(v)}
              y2={scales.sy(v)}
              x1={pad.l}
              x2={width - pad.r}
              stroke="var(--line-grid)"
            />
          ))}
          <line
            x1={pad.l}
            x2={width - pad.r}
            y1={height - pad.b}
            y2={height - pad.b}
            stroke="var(--line-axis)"
          />
          <line x1={pad.l} x2={pad.l} y1={pad.t} y2={height - pad.b} stroke="var(--line-axis)" />
          {tx.map((v) => (
            <text
              key={`tx${v}`}
              x={scales.sx(v)}
              y={height - pad.b + 14}
              textAnchor="middle"
              className="fill-[var(--ink-muted)] text-[10px] @max-md:text-[16px]"
            >
              {label(v, dx)}
            </text>
          ))}
          {ty.map((v) => (
            <text
              key={`ty${v}`}
              x={pad.l - 6}
              y={scales.sy(v) + 3}
              textAnchor="end"
              className="fill-[var(--ink-muted)] text-[10px] @max-md:text-[16px]"
            >
              {label(v, dy)}
            </text>
          ))}
          {xLabel && (
            <text
              x={(pad.l + width - pad.r) / 2}
              y={height - 4}
              textAnchor="middle"
              className="fill-[var(--ink-secondary)] text-[11px] @max-md:text-[17px]"
            >
              {xLabel}
            </text>
          )}
          {yLabel && (
            <text
              transform={`translate(11 ${(pad.t + height - pad.b) / 2}) rotate(-90)`}
              textAnchor="middle"
              className="fill-[var(--ink-secondary)] text-[11px] @max-md:text-[17px]"
            >
              {yLabel}
            </text>
          )}
        </g>
        <defs>
          <clipPath id={clipId}>
            <rect x={pad.l} y={pad.t} width={width - pad.l - pad.r} height={height - pad.t - pad.b} />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`}>{children}</g>
      </svg>
    </Ctx.Provider>
  );
}

function toSvg(svg: SVGSVGElement, e: { clientX: number; clientY: number }) {
  const pt = svg.createSVGPoint();
  pt.x = e.clientX;
  pt.y = e.clientY;
  const m = svg.getScreenCTM();
  return m ? pt.matrixTransform(m.inverse()) : { x: 0, y: 0 };
}

/** Labeled points: class A = circle, class B = square (shape + color). */
export function LabeledPoints({
  points,
  highlight,
  dim,
  r = 4.5,
}: {
  points: { x: number; y: number; label: 0 | 1 }[];
  highlight?: Set<number>;
  dim?: Set<number>;
  r?: number;
}) {
  const { sx, sy } = useScales();
  return (
    <g>
      {points.map((p, i) => {
        const cx = sx(p.x);
        const cy = sy(p.y);
        const fill = CLASS_COLOR[p.label];
        const op = dim?.has(i) ? 0.25 : 1;
        const ring = highlight?.has(i);
        return p.label === 0 ? (
          <circle
            key={i}
            cx={cx}
            cy={cy}
            r={r}
            fill={fill}
            stroke={ring ? "var(--ink-primary)" : "var(--surface-1)"}
            strokeWidth={ring ? 2 : 1.5}
            opacity={op}
          />
        ) : (
          <rect
            key={i}
            x={cx - r}
            y={cy - r}
            width={2 * r}
            height={2 * r}
            rx={1.5}
            fill={fill}
            stroke={ring ? "var(--ink-primary)" : "var(--surface-1)"}
            strokeWidth={ring ? 2 : 1.5}
            opacity={op}
          />
        );
      })}
    </g>
  );
}

/** Plain points (regression data). */
export function Points({
  points,
  color = "var(--series-1)",
  r = 4.5,
}: {
  points: { x: number; y: number }[];
  color?: string;
  r?: number;
}) {
  const { sx, sy } = useScales();
  return (
    <g>
      {points.map((p, i) => (
        <circle
          key={i}
          cx={sx(p.x)}
          cy={sy(p.y)}
          r={r}
          fill={color}
          stroke="var(--surface-1)"
          strokeWidth={1.5}
        />
      ))}
    </g>
  );
}

/**
 * Decision regions: a grid of cells shaded toward the class color by confidence |p − 0.5|.
 * `proba` returns P(class B). Cheap enough for res ≤ 50 with small models.
 */
export function Regions({
  proba,
  res = 36,
  strength = 0.26,
}: {
  proba: (q: { x: number; y: number }) => number;
  res?: number;
  strength?: number;
}) {
  const { sx, sy, domain } = useScales();
  const cells = useMemo(() => {
    const out: { x: number; y: number; p: number }[] = [];
    const dx = (domain.x[1] - domain.x[0]) / res;
    const dy = (domain.y[1] - domain.y[0]) / res;
    for (let i = 0; i < res; i++)
      for (let j = 0; j < res; j++) {
        const x = domain.x[0] + (i + 0.5) * dx;
        const y = domain.y[0] + (j + 0.5) * dy;
        out.push({ x, y, p: proba({ x, y }) });
      }
    return { out, dx, dy };
  }, [proba, res, domain]);
  const w = Math.abs(sx(domain.x[0] + cells.dx) - sx(domain.x[0])) + 0.5;
  const h = Math.abs(sy(domain.y[0] + cells.dy) - sy(domain.y[0])) + 0.5;
  return (
    <g aria-hidden>
      {cells.out.map((c, k) => (
        <rect
          key={k}
          x={sx(c.x) - w / 2}
          y={sy(c.y) - h / 2}
          width={w}
          height={h}
          fill={c.p >= 0.5 ? CLASS_COLOR[1] : CLASS_COLOR[0]}
          opacity={strength * Math.min(1, Math.abs(c.p - 0.5) * 2) + 0.04}
        />
      ))}
    </g>
  );
}

/** A function y = f(x) drawn as a 2px polyline across the x-domain. */
export function FnLine({
  f,
  color = "var(--ink-primary)",
  dash,
  width = 2,
  samples = 120,
}: {
  f: (x: number) => number;
  color?: string;
  dash?: string;
  width?: number;
  samples?: number;
}) {
  const { sx, sy, domain } = useScales();
  // Non-finite values break the line (gaps), so callers can return NaN to stop a curve.
  let d = "";
  let pen = false;
  for (let i = 0; i <= samples; i++) {
    const x = domain.x[0] + ((domain.x[1] - domain.x[0]) * i) / samples;
    const y = f(x);
    if (!Number.isFinite(y)) {
      pen = false;
      continue;
    }
    d += `${pen ? "L" : "M"}${sx(x).toFixed(1)},${sy(y).toFixed(1)}`;
    pen = true;
  }
  return (
    <path
      d={d}
      fill="none"
      stroke={color}
      strokeWidth={width}
      strokeDasharray={dash}
      strokeLinejoin="round"
    />
  );
}

/** Implicit line a·x + b·y + c = 0 (for linear boundaries and margins). */
export function ImplicitLine({
  a,
  b,
  c,
  color = "var(--ink-primary)",
  dash,
  width = 2,
}: {
  a: number;
  b: number;
  c: number;
  color?: string;
  dash?: string;
  width?: number;
}) {
  const { sx, sy, domain } = useScales();
  const [x0, x1] = domain.x;
  const [y0, y1] = domain.y;
  let p: [number, number][];
  if (Math.abs(b) > 1e-9)
    p = [
      [x0, -(a * x0 + c) / b],
      [x1, -(a * x1 + c) / b],
    ];
  else if (Math.abs(a) > 1e-9)
    p = [
      [-c / a, y0],
      [-c / a, y1],
    ];
  else return null;
  return (
    <line
      x1={sx(p[0]![0])}
      y1={sy(p[0]![1])}
      x2={sx(p[1]![0])}
      y2={sy(p[1]![1])}
      stroke={color}
      strokeWidth={width}
      strokeDasharray={dash}
    />
  );
}

/**
 * Draggable handle in data coordinates. Pointer drag plus keyboard: arrows move by 1% of the
 * domain (Shift = 5%). Always focusable and labelled.
 */
export function Handle({
  x,
  y,
  onMove,
  label,
  color = "var(--accent)",
  r = 7,
}: {
  x: number;
  y: number;
  onMove: (p: { x: number; y: number }) => void;
  label: string;
  color?: string;
  r?: number;
}) {
  const { sx, sy, ix, iy, domain } = useScales();
  const dragging = useRef(false);
  const clampX = useCallback((v: number) => Math.min(domain.x[1], Math.max(domain.x[0], v)), [domain]);
  const clampY = useCallback((v: number) => Math.min(domain.y[1], Math.max(domain.y[0], v)), [domain]);

  const onPointerDown = (e: React.PointerEvent<SVGGElement>) => {
    e.stopPropagation();
    dragging.current = true;
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent<SVGGElement>) => {
    if (!dragging.current) return;
    const svg = (e.currentTarget as SVGGElement).ownerSVGElement;
    if (!svg) return;
    const p = toSvg(svg, e);
    onMove({ x: clampX(ix(p.x)), y: clampY(iy(p.y)) });
  };
  const onPointerUp = () => (dragging.current = false);
  const onKeyDown = (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 0.05 : 0.01;
    const dx = (domain.x[1] - domain.x[0]) * step;
    const dy = (domain.y[1] - domain.y[0]) * step;
    const m: Record<string, [number, number]> = {
      ArrowLeft: [-dx, 0],
      ArrowRight: [dx, 0],
      ArrowUp: [0, dy],
      ArrowDown: [0, -dy],
    };
    const d = m[e.key];
    if (!d) return;
    e.preventDefault();
    onMove({ x: clampX(x + d[0]), y: clampY(y + d[1]) });
  };

  return (
    <g
      role="slider"
      aria-valuemin={domain.x[0]}
      aria-valuemax={domain.x[1]}
      aria-valuenow={Number(x.toFixed(2))}
      tabIndex={0}
      aria-label={label}
      aria-valuetext={`x ${x.toFixed(2)}, y ${y.toFixed(2)}`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onKeyDown={onKeyDown}
      className="cursor-grab outline-none focus-visible:[&>circle:first-child]:stroke-[var(--focus)]"
    >
      <circle cx={sx(x)} cy={sy(y)} r={r + 8} fill="transparent" stroke="transparent" strokeWidth={2} />
      <circle cx={sx(x)} cy={sy(y)} r={r} fill={color} stroke="var(--surface-0)" strokeWidth={2} />
    </g>
  );
}

/** Legend row (HTML) for ≥ 2 series; shapes match the marks. */
export function ClassLegend({ names = CLASS_NAME }: { names?: readonly [string, string] }) {
  return (
    <div className="text-ink-secondary flex flex-wrap gap-4 px-2 pt-1 text-xs">
      <span className="inline-flex items-center gap-1.5">
        <svg width="10" height="10" aria-hidden>
          <circle cx="5" cy="5" r="4.5" fill={CLASS_COLOR[0]} />
        </svg>
        {names[0]}
      </span>
      <span className="inline-flex items-center gap-1.5">
        <svg width="10" height="10" aria-hidden>
          <rect x="0.5" y="0.5" width="9" height="9" rx="1.5" fill={CLASS_COLOR[1]} />
        </svg>
        {names[1]}
      </span>
    </div>
  );
}

export function LegendItem({ color, label, dash }: { color: string; label: string; dash?: boolean }) {
  return (
    <span className="text-ink-secondary inline-flex items-center gap-1.5 text-xs">
      <svg width="18" height="6" aria-hidden>
        <line
          x1="0"
          x2="18"
          y1="3"
          y2="3"
          stroke={color}
          strokeWidth="2"
          strokeDasharray={dash ? "4 3" : undefined}
        />
      </svg>
      {label}
    </span>
  );
}
