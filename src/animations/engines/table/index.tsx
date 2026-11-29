"use client";
// table engine: tables drawn in SVG so rows can be connected and highlighted. The same data is
// also offered as a real HTML table by the scene, for screen readers and copying.

export const ROW_H = 26;
export const HEAD_H = 24;

export const rowCenter = (y: number, i: number) => y + HEAD_H + i * ROW_H + ROW_H / 2;

export function SvgTable({
  x,
  y,
  title,
  columns,
  rows,
  colWidth = 82,
  lit,
  dim,
  onHover,
}: {
  x: number;
  y: number;
  title: string;
  columns: string[];
  rows: (string | number)[][];
  colWidth?: number;
  lit?: ReadonlySet<number>;
  dim?: ReadonlySet<number>;
  onHover?: (row: number | null) => void;
}) {
  const width = columns.length * colWidth;
  return (
    <g>
      <text x={x} y={y - 8} fontSize="12" fontWeight="600" fill="var(--ink-primary)">
        {title}
      </text>
      <rect
        x={x}
        y={y}
        width={width}
        height={HEAD_H + rows.length * ROW_H}
        rx={8}
        fill="var(--surface-2)"
        stroke="var(--line-axis)"
      />
      {columns.map((c, i) => (
        <text key={c} x={x + i * colWidth + 8} y={y + 16} fontSize="10.5" fill="var(--ink-muted)">
          {c}
        </text>
      ))}
      <line x1={x} x2={x + width} y1={y + HEAD_H} y2={y + HEAD_H} stroke="var(--line-axis)" />
      {rows.map((row, i) => (
        <g
          key={i}
          opacity={dim?.has(i) ? 0.45 : 1}
          onMouseEnter={onHover ? () => onHover(i) : undefined}
          onMouseLeave={onHover ? () => onHover(null) : undefined}
        >
          <rect
            x={x + 2}
            y={y + HEAD_H + i * ROW_H + 1}
            width={width - 4}
            height={ROW_H - 2}
            rx={4}
            fill={lit?.has(i) ? "var(--accent-soft)" : "transparent"}
            stroke={lit?.has(i) ? "var(--accent)" : "none"}
          />
          {row.map((v, j) => (
            <text
              key={j}
              x={x + j * colWidth + 8}
              y={rowCenter(y, i) + 4}
              fontSize="12"
              fill={v === "NULL" ? "var(--ink-muted)" : "var(--ink-primary)"}
              fontStyle={v === "NULL" ? "italic" : undefined}
              fontFamily="var(--font-plex-mono), monospace"
            >
              {v}
            </text>
          ))}
        </g>
      ))}
    </g>
  );
}
