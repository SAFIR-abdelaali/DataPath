"use client";
// graph engine: node-link diagrams with highlighted paths (flowcharts, DAGs, decision trees).
// Layout is explicit (column/row grid units) to keep diagrams stable and readable.

export type GNode = {
  id: string;
  label: string;
  col: number;
  row: number;
  kind?: "question" | "answer" | "result" | "muted";
};
export type GEdge = { from: string; to: string; label?: string };

const KIND: Record<NonNullable<GNode["kind"]>, { fill: string; stroke: string; ink: string }> = {
  question: { fill: "var(--surface-2)", stroke: "var(--line-axis)", ink: "var(--ink-primary)" },
  answer: { fill: "var(--surface-2)", stroke: "var(--ink-muted)", ink: "var(--ink-primary)" },
  result: { fill: "var(--accent-soft)", stroke: "var(--accent)", ink: "var(--ink-primary)" },
  muted: { fill: "transparent", stroke: "var(--line-border)", ink: "var(--ink-muted)" },
};

export function FlowGraph({
  nodes,
  edges,
  active,
  colW = 190,
  rowH = 74,
  nodeW = 168,
  nodeH = 46,
  ariaLabel,
}: {
  nodes: GNode[];
  edges: GEdge[];
  active: Set<string>;
  colW?: number;
  rowH?: number;
  nodeW?: number;
  nodeH?: number;
  ariaLabel: string;
}) {
  const cols = Math.max(...nodes.map((n) => n.col)) + 1;
  const rows = Math.max(...nodes.map((n) => n.row)) + 1;
  const W = cols * colW + 20;
  const H = rows * rowH + 20;
  const pos = new Map(
    nodes.map((n) => [n.id, { x: 10 + n.col * colW + (colW - nodeW) / 2, y: 10 + n.row * rowH }]),
  );
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={ariaLabel}>
      {edges.map((e) => {
        const a = pos.get(e.from)!;
        const b = pos.get(e.to)!;
        const on = active.has(e.from) && active.has(e.to);
        const x1 = a.x + nodeW / 2,
          y1 = a.y + nodeH,
          x2 = b.x + nodeW / 2,
          y2 = b.y;
        const my = (y1 + y2) / 2;
        return (
          <g key={`${e.from}-${e.to}`}>
            <path
              d={`M${x1},${y1} C${x1},${my} ${x2},${my} ${x2},${y2}`}
              fill="none"
              stroke={on ? "var(--accent)" : "var(--line-axis)"}
              strokeWidth={on ? 2.5 : 1.2}
              strokeDasharray={on ? undefined : "3 4"}
            />
            {e.label && (
              <text
                x={(x1 + x2) / 2 + 4}
                y={my - 3}
                className="text-[10px]"
                fill={on ? "var(--ink-primary)" : "var(--ink-muted)"}
              >
                {e.label}
              </text>
            )}
          </g>
        );
      })}
      {nodes.map((n) => {
        const p = pos.get(n.id)!;
        const k = KIND[active.has(n.id) ? (n.kind ?? "question") : "muted"];
        const lines = n.label.split("\n");
        return (
          <g key={n.id}>
            <rect
              x={p.x}
              y={p.y}
              width={nodeW}
              height={nodeH}
              rx={8}
              fill={k.fill}
              stroke={k.stroke}
              strokeWidth={active.has(n.id) ? 1.5 : 1}
            />
            {lines.map((l, i) => (
              <text
                key={i}
                x={p.x + nodeW / 2}
                y={p.y + nodeH / 2 + (i - (lines.length - 1) / 2) * 13 + 4}
                textAnchor="middle"
                className="text-[11.5px]"
                fill={k.ink}
                fontWeight={n.kind === "result" && active.has(n.id) ? 600 : 400}
              >
                {l}
              </text>
            ))}
          </g>
        );
      })}
    </svg>
  );
}
