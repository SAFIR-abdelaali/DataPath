"use client";
// flow engine: stages joined by lanes, with records moving along them and queues piling up.
// Shapes carry meaning alongside color: moving records are dots, queued ones are squares.

export type XY = { x: number; y: number };

/** A labelled processing stage. */
export function StageBox({
  x,
  y,
  w = 92,
  h = 44,
  label,
  sub,
  emphasis = false,
}: {
  x: number;
  y: number;
  w?: number;
  h?: number;
  label: string;
  sub?: string;
  emphasis?: boolean;
}) {
  return (
    <g>
      <rect
        x={x - w / 2}
        y={y - h / 2}
        width={w}
        height={h}
        rx={9}
        fill="var(--surface-2)"
        stroke={emphasis ? "var(--ink-primary)" : "var(--line-axis)"}
        strokeWidth={emphasis ? 1.75 : 1}
      />
      <text x={x} y={sub ? y - 2 : y + 4} textAnchor="middle" fontSize="12" fill="var(--ink-primary)">
        {label}
      </text>
      {sub && (
        <text x={x} y={y + 13} textAnchor="middle" fontSize="10" fill="var(--ink-muted)">
          {sub}
        </text>
      )}
    </g>
  );
}

export function Lane({ from, to, dashed = false }: { from: XY; to: XY; dashed?: boolean }) {
  return (
    <line
      x1={from.x}
      y1={from.y}
      x2={to.x}
      y2={to.y}
      stroke="var(--line-axis)"
      strokeWidth={2}
      strokeDasharray={dashed ? "5 4" : undefined}
    />
  );
}

/** Records spaced along a lane; their number reflects the flow rate, their offset the clock. */
export function Stream({
  from,
  to,
  rate,
  phase,
  color = "var(--series-1)",
}: {
  from: XY;
  to: XY;
  rate: number;
  phase: number;
  color?: string;
}) {
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  const count = rate <= 0 ? 0 : Math.max(1, Math.round((rate * length) / 220));
  return (
    <g aria-hidden>
      {Array.from({ length: count }, (_, i) => {
        const t = (phase + i / count) % 1;
        return (
          <circle
            key={i}
            r={4}
            fill={color}
            stroke="var(--surface-1)"
            strokeWidth={1.5}
            transform={`translate(${from.x + (to.x - from.x) * t} ${from.y + (to.y - from.y) * t})`}
          />
        );
      })}
    </g>
  );
}

/** A queue drawn as a block of squares; beyond `max` the number says how many more. */
export function Queue({
  x,
  y,
  count,
  max = 40,
  label,
}: {
  x: number;
  y: number;
  count: number;
  max?: number;
  label: string;
}) {
  const shown = Math.min(max, Math.ceil(count));
  const perRow = 8;
  return (
    <g>
      {Array.from({ length: shown }, (_, i) => (
        <rect
          key={i}
          x={x + (i % perRow) * 9 - (perRow * 9) / 2}
          y={y - Math.floor(i / perRow) * 9}
          width={7}
          height={7}
          rx={1.5}
          fill="var(--series-2)"
        />
      ))}
      <text x={x} y={y + 22} textAnchor="middle" fontSize="11" fill="var(--ink-secondary)">
        {label}: {Math.round(count)}
        {count > max ? ` (showing ${max})` : ""}
      </text>
    </g>
  );
}
