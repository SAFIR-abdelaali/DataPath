"use client";
// grid engine: populations of equally likely cells. Each kind has its own shape and color, and
// the legend repeats both with a count, so identity never rests on color.

export type Shape = "square" | "circle" | "triangle" | "diamond" | "ring" | "dot";
export interface CellKind {
  label: string;
  shape: Shape;
  color: string;
}

export function Mark({
  shape,
  color,
  x,
  y,
  r,
}: {
  shape: Shape;
  color: string;
  x: number;
  y: number;
  r: number;
}) {
  if (shape === "square")
    return <rect x={x - r} y={y - r} width={2 * r} height={2 * r} rx={1} fill={color} />;
  if (shape === "circle") return <circle cx={x} cy={y} r={r} fill={color} />;
  if (shape === "triangle")
    return (
      <polygon points={`${x},${y - r * 1.15} ${x + r * 1.1},${y + r} ${x - r * 1.1},${y + r}`} fill={color} />
    );
  if (shape === "diamond")
    return (
      <polygon
        points={`${x},${y - r * 1.25} ${x + r * 1.25},${y} ${x},${y + r * 1.25} ${x - r * 1.25},${y}`}
        fill={color}
      />
    );
  if (shape === "ring")
    return <circle cx={x} cy={y} r={r * 0.85} fill="none" stroke={color} strokeWidth={r * 0.5} />;
  return <circle cx={x} cy={y} r={r * 0.4} fill={color} />;
}

/** Cells in reading order; `cells[i]` indexes into `kinds`. */
export function CellGrid({
  cells,
  kinds,
  cols,
  dim,
  cell = 14,
  ariaLabel,
}: {
  cells: number[];
  kinds: CellKind[];
  cols: number;
  /** Kinds drawn faintly (filtered out of view). */
  dim?: ReadonlySet<number>;
  cell?: number;
  ariaLabel: string;
}) {
  const rows = Math.ceil(cells.length / cols);
  return (
    <svg
      viewBox={`0 0 ${cols * cell} ${rows * cell}`}
      className="mx-auto block h-auto w-full"
      style={{ maxWidth: Math.max(cols * cell, 360) }}
      role="img"
      aria-label={ariaLabel}
    >
      {cells.map((k, i) => {
        const kind = kinds[k]!;
        return (
          <g key={i} opacity={dim?.has(k) ? 0.12 : 1}>
            <Mark
              shape={kind.shape}
              color={kind.color}
              x={(i % cols) * cell + cell / 2}
              y={Math.floor(i / cols) * cell + cell / 2}
              r={cell * 0.34}
            />
          </g>
        );
      })}
    </svg>
  );
}

export function KindLegend({ kinds, counts }: { kinds: CellKind[]; counts: number[] }) {
  return (
    <ul className="text-ink-secondary m-0 flex list-none flex-wrap gap-x-4 gap-y-1 px-2 pt-2 pl-2 text-xs">
      {kinds.map((k, i) => (
        <li key={k.label} className="m-0 inline-flex items-center gap-1.5">
          <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
            <Mark shape={k.shape} color={k.color} x={6} y={6} r={4.5} />
          </svg>
          {k.label}: {counts[i]}
        </li>
      ))}
    </ul>
  );
}

/** Expand counts into a cell list, in kind order. */
export const cellsFrom = (counts: number[]) =>
  counts.flatMap((n, kind) => new Array<number>(Math.max(0, n)).fill(kind));
