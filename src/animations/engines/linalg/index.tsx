"use client";
// linalg engine: pseudo-3-D vector views in plain SVG (orthographic projection with yaw/pitch).
// No WebGL. Drag to orbit; arrow keys rotate when the canvas is focused.
import { createContext, useContext, useRef } from "react";

export type V3 = [number, number, number];
type Ctx = { project: (p: V3) => [number, number]; depth: (p: V3) => number };
const C = createContext<Ctx | null>(null);
const use3d = () => {
  const c = useContext(C);
  if (!c) throw new Error("linalg components must be inside <Scene3D>");
  return c;
};

export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const scale = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const norm = (a: V3) => Math.sqrt(dot(a, a));

/** Orthogonal projection of y onto span{a, b} via the 2×2 normal equations. */
export function projectOntoPlane(y: V3, a: V3, b: V3) {
  const aa = dot(a, a),
    ab = dot(a, b),
    bb = dot(b, b),
    ay = dot(a, y),
    by = dot(b, y);
  const det = aa * bb - ab * ab;
  const c1 = (bb * ay - ab * by) / det;
  const c2 = (aa * by - ab * ay) / det;
  const yhat = add(scale(a, c1), scale(b, c2));
  return { yhat, coef: [c1, c2] as const, residual: sub(y, yhat) };
}

export function Scene3D({
  yaw,
  pitch,
  onOrbit,
  zoom = 70,
  width = 560,
  height = 400,
  ariaLabel,
  children,
}: {
  yaw: number;
  pitch: number;
  onOrbit: (yaw: number, pitch: number) => void;
  zoom?: number;
  width?: number;
  height?: number;
  ariaLabel: string;
  children: React.ReactNode;
}) {
  const drag = useRef<{ x: number; y: number; yaw: number; pitch: number } | null>(null);
  const cy = Math.cos(yaw),
    sy = Math.sin(yaw),
    cp = Math.cos(pitch),
    sp = Math.sin(pitch);
  const rot = (p: V3): V3 => {
    // yaw around z (up), then pitch around x
    const x1 = cy * p[0] - sy * p[1];
    const y1 = sy * p[0] + cy * p[1];
    const z1 = p[2];
    return [x1, cp * y1 - sp * z1, sp * y1 + cp * z1];
  };
  const ctx: Ctx = {
    project: (p) => {
      const r = rot(p);
      return [width / 2 + zoom * r[0], height / 2 - zoom * r[2]];
    },
    depth: (p) => rot(p)[1],
  };
  const clampPitch = (v: number) => Math.max(-1.2, Math.min(1.2, v));

  return (
    <C.Provider value={ctx}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="block h-auto w-full cursor-grab touch-none select-none focus-visible:outline-2"
        role="img"
        aria-label={`${ariaLabel}. Drag or use arrow keys to rotate.`}
        tabIndex={0}
        onPointerDown={(e) => {
          drag.current = { x: e.clientX, y: e.clientY, yaw, pitch };
          (e.currentTarget as Element).setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!drag.current) return;
          onOrbit(
            drag.current.yaw + (e.clientX - drag.current.x) * 0.01,
            clampPitch(drag.current.pitch + (e.clientY - drag.current.y) * 0.01),
          );
        }}
        onPointerUp={() => (drag.current = null)}
        onKeyDown={(e) => {
          const m: Record<string, [number, number]> = {
            ArrowLeft: [-0.1, 0],
            ArrowRight: [0.1, 0],
            ArrowUp: [0, -0.1],
            ArrowDown: [0, 0.1],
          };
          const d = m[e.key];
          if (!d) return;
          e.preventDefault();
          onOrbit(yaw + d[0], clampPitch(pitch + d[1]));
        }}
      >
        {children}
      </svg>
    </C.Provider>
  );
}

export function Axes3D({
  length = 2.4,
  labels = ["x₁", "x₂", "x₃"],
}: {
  length?: number;
  labels?: [string, string, string];
}) {
  const { project } = use3d();
  const o = project([0, 0, 0]);
  const ends: V3[] = [
    [length, 0, 0],
    [0, length, 0],
    [0, 0, length],
  ];
  return (
    <g aria-hidden>
      {ends.map((e, i) => {
        const p = project(e);
        return (
          <g key={i}>
            <line x1={o[0]} y1={o[1]} x2={p[0]} y2={p[1]} stroke="var(--line-axis)" strokeWidth={1} />
            <text x={p[0] + 4} y={p[1] - 4} className="fill-[var(--ink-muted)] text-[11px]">
              {labels[i]}
            </text>
          </g>
        );
      })}
    </g>
  );
}

export function Arrow3D({
  from = [0, 0, 0],
  to,
  color,
  label,
  width = 2.5,
  dash,
}: {
  from?: V3;
  to: V3;
  color: string;
  label?: string;
  width?: number;
  dash?: string;
}) {
  const { project } = use3d();
  const a = project(from);
  const b = project(to);
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const h = 9;
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return (
    <g>
      <line
        x1={a[0]}
        y1={a[1]}
        x2={b[0]}
        y2={b[1]}
        stroke={color}
        strokeWidth={width}
        strokeDasharray={dash}
      />
      {len > 12 && (
        <polygon
          points={`${b[0]},${b[1]} ${b[0] - h * Math.cos(ang - 0.4)},${b[1] - h * Math.sin(ang - 0.4)} ${b[0] - h * Math.cos(ang + 0.4)},${b[1] - h * Math.sin(ang + 0.4)}`}
          fill={color}
        />
      )}
      {label && (
        <text x={b[0] + 6} y={b[1] - 6} className="fill-[var(--ink-primary)] text-[12px] font-semibold">
          {label}
        </text>
      )}
    </g>
  );
}

/** Parallelogram patch spanned by u and v (centered on the origin), as a tinted plane. */
export function PlanePatch({
  u,
  v,
  extent = 1.6,
  color = "var(--accent)",
}: {
  u: V3;
  v: V3;
  extent?: number;
  color?: string;
}) {
  const { project } = use3d();
  const corners: V3[] = [
    add(scale(u, -extent), scale(v, -extent)),
    add(scale(u, extent), scale(v, -extent)),
    add(scale(u, extent), scale(v, extent)),
    add(scale(u, -extent), scale(v, extent)),
  ];
  return (
    <polygon
      points={corners.map((c) => project(c).join(",")).join(" ")}
      fill={color}
      fillOpacity={0.08}
      stroke={color}
      strokeOpacity={0.35}
    />
  );
}

/** Horizontal plane z = h over [-s, s]². */
export function HorizontalPlane({
  h,
  s = 1.2,
  color = "var(--accent)",
}: {
  h: number;
  s?: number;
  color?: string;
}) {
  const { project } = use3d();
  const pts: V3[] = [
    [-s, -s, h],
    [s, -s, h],
    [s, s, h],
    [-s, s, h],
  ];
  return (
    <polygon
      points={pts.map((p) => project(p).join(",")).join(" ")}
      fill={color}
      fillOpacity={0.12}
      stroke={color}
      strokeOpacity={0.6}
    />
  );
}

/** Points drawn back-to-front so nearer points overlap farther ones. */
export function Points3D({
  points,
  r = 4,
}: {
  points: { p: V3; color: string; square?: boolean }[];
  r?: number;
}) {
  const { project, depth } = use3d();
  const sorted = [...points].sort((a, b) => depth(b.p) - depth(a.p));
  return (
    <g>
      {sorted.map(({ p, color, square }, i) => {
        const [x, y] = project(p);
        return square ? (
          <rect
            key={i}
            x={x - r}
            y={y - r}
            width={2 * r}
            height={2 * r}
            rx={1.5}
            fill={color}
            stroke="var(--surface-1)"
          />
        ) : (
          <circle key={i} cx={x} cy={y} r={r} fill={color} stroke="var(--surface-1)" />
        );
      })}
    </g>
  );
}

/** Small right-angle marker at corner c between directions d1 and d2. */
export function RightAngle({ at, d1, d2, size = 0.18 }: { at: V3; d1: V3; d2: V3; size?: number }) {
  const { project } = use3d();
  const u = scale(d1, size / (norm(d1) || 1));
  const v = scale(d2, size / (norm(d2) || 1));
  const p = [add(at, u), add(add(at, u), v), add(at, v)].map((q) => project(q).join(","));
  return <polyline points={p.join(" ")} fill="none" stroke="var(--ink-primary)" strokeWidth={1.5} />;
}
