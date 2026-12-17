"use client";
// Drawing for the panel kinds of a kit scene. Tone never carries meaning alone: bad items are
// dashed or crossed, and every mark has a text label or a table equivalent.
import { useId } from "react";
import { ScrollCanvas } from "../runtime/scene-shell";
import type { Panel, Tone } from "./model";

const COLOR: Record<Tone, string> = {
  plain: "var(--line-axis)",
  a: "var(--series-1)",
  b: "var(--series-2)",
  c: "var(--series-3)",
  d: "var(--series-4)",
  e: "var(--series-7)",
  good: "var(--series-6)",
  bad: "var(--series-8)",
  muted: "var(--ink-muted)",
};

const wash = (tone: Tone, percent: number) =>
  tone === "plain" ? "var(--surface-2)" : `color-mix(in srgb, ${COLOR[tone]} ${percent}%, var(--surface-2))`;

const W = 640;

function Flow({ panel, label }: { panel: Extract<Panel, { kind: "flow" }>; label: string }) {
  const arrow = useId().replace(/:/g, "");
  const maxX = Math.max(...panel.nodes.map((n) => n.x), 0);
  const maxY = Math.max(...panel.nodes.map((n) => n.y), 0);
  const columns = maxX + 1;
  const w = Math.min(132, W / columns - 18);
  const h = 44;
  const height = (maxY + 1) * 76;
  const at = (id: string) => {
    const n = panel.nodes.find((node) => node.id === id)!;
    return { x: ((n.x + 0.5) * W) / columns, y: n.y * 76 + 38 };
  };
  // where the straight line between two box centers leaves a box
  const trim = (from: { x: number; y: number }, to: { x: number; y: number }) => {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const t = Math.min((w / 2 + 3) / Math.abs(dx || 1e-9), (h / 2 + 3) / Math.abs(dy || 1e-9));
    return { x: from.x + dx * t, y: from.y + dy * t };
  };
  return (
    <ScrollCanvas label={label}>
      <svg viewBox={`0 0 ${W} ${height}`} className="block h-auto w-full" role="img" aria-label={label}>
        <defs>
          <marker
            id={arrow}
            viewBox="0 0 8 8"
            refX="7"
            refY="4"
            markerWidth="7"
            markerHeight="7"
            orient="auto"
          >
            <path d="M0 0 L8 4 L0 8 z" fill="var(--ink-muted)" />
          </marker>
        </defs>
        {panel.edges.map((e, i) => {
          const a = trim(at(e.from), at(e.to));
          const b = trim(at(e.to), at(e.from));
          return (
            <g key={i}>
              <line
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke={e.tone ? COLOR[e.tone] : "var(--line-axis)"}
                strokeWidth={e.tone ? 2.5 : 1.5}
                strokeDasharray={e.dashed || e.tone === "bad" ? "5 4" : undefined}
                markerEnd={`url(#${arrow})`}
              />
              {e.label && (
                <text
                  x={(a.x + b.x) / 2}
                  y={(a.y + b.y) / 2 - 5}
                  textAnchor="middle"
                  fontSize="10.5"
                  fill="var(--ink-secondary)"
                  stroke="var(--surface-1)"
                  strokeWidth="3"
                  paintOrder="stroke"
                >
                  {e.label}
                </text>
              )}
            </g>
          );
        })}
        {panel.nodes.map((n) => {
          const { x, y } = at(n.id);
          const tone = n.tone ?? "plain";
          const fit = (text: string, size: number) =>
            text.length * size * 0.55 > w - 6
              ? { textLength: w - 8, lengthAdjust: "spacingAndGlyphs" as const }
              : {};
          return (
            <g key={n.id}>
              <rect
                x={x - w / 2}
                y={y - h / 2}
                width={w}
                height={h}
                rx={8}
                fill={wash(tone, 18)}
                stroke={COLOR[tone]}
                strokeWidth={tone === "plain" || tone === "muted" ? 1 : 1.75}
                strokeDasharray={tone === "bad" ? "5 3" : undefined}
              />
              <text
                x={x}
                y={n.sub ? y - 3 : y + 4}
                textAnchor="middle"
                fontSize="12"
                fill={tone === "muted" ? "var(--ink-muted)" : "var(--ink-primary)"}
                {...fit(n.label, 12)}
              >
                {n.label}
              </text>
              {n.sub && (
                <text
                  x={x}
                  y={y + 13}
                  textAnchor="middle"
                  fontSize="10"
                  fill="var(--ink-secondary)"
                  {...fit(n.sub, 10)}
                >
                  {n.sub}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </ScrollCanvas>
  );
}

function Bars({ panel }: { panel: Extract<Panel, { kind: "bars" }> }) {
  const max = panel.max ?? Math.max(...panel.items.map((i) => Math.abs(i.value)), 1e-9);
  return (
    <ul className="m-0 list-none space-y-1.5 p-0">
      {panel.items.map((item, i) => (
        <li key={i} className="grid grid-cols-[minmax(5rem,10rem)_1fr_auto] items-center gap-2 text-xs">
          <span className="text-ink-secondary min-w-0 break-words">{item.label}</span>
          <span className="bg-surface-3/60 h-3.5 overflow-hidden rounded-sm" aria-hidden>
            <span
              className="block h-full rounded-r-sm"
              style={{
                width: `${Math.min(100, (Math.abs(item.value) / max) * 100)}%`,
                background: COLOR[item.tone ?? "a"],
                // negative values are striped so the sign does not depend on color
                backgroundImage:
                  item.value < 0
                    ? "repeating-linear-gradient(45deg, transparent 0 3px, var(--surface-1) 3px 5px)"
                    : undefined,
              }}
            />
          </span>
          <span className="text-ink font-mono tabular-nums">{item.text ?? item.value}</span>
        </li>
      ))}
    </ul>
  );
}

function Table({ panel, label }: { panel: Extract<Panel, { kind: "table" }>; label: string }) {
  return (
    <div className="overflow-x-auto" role="region" aria-label={label} tabIndex={0}>
      <table className="w-full border-collapse text-left text-xs">
        <thead>
          <tr>
            {panel.head.map((h, i) => (
              <th key={i} scope="col" className="border-line text-ink-muted border-b px-2 py-1 font-medium">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {panel.rows.map((r, i) => (
            <tr
              key={i}
              // muted rows keep the plain surface so their lighter text stays readable
              style={{ background: r.tone && r.tone !== "muted" ? wash(r.tone, 16) : undefined }}
            >
              {r.cells.map((c, j) => (
                <td
                  key={j}
                  className={`border-line border-b px-2 py-1 align-top ${r.tone === "muted" ? "text-ink-muted" : "text-ink"}`}
                >
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const PLOT = { left: 52, right: 14, top: 12, bottom: 36, height: 270 };
const nice = (v: number) =>
  Math.abs(v) >= 10000
    ? `${Math.round(v / 1000)}k`
    : v.toLocaleString("en-US", { maximumFractionDigits: Math.abs(v) < 10 ? 2 : 0 });

function Axes({ domain, x, y }: { domain: [number, number, number, number]; x: string; y: string }) {
  const [x0, x1, y0, y1] = domain;
  const bottom = PLOT.height - PLOT.bottom;
  return (
    <g fontSize="10" fill="var(--ink-muted)">
      {[0, 0.25, 0.5, 0.75, 1].map((t) => {
        const gy = bottom - t * (bottom - PLOT.top);
        const gx = PLOT.left + t * (W - PLOT.left - PLOT.right);
        return (
          <g key={t}>
            <line
              x1={PLOT.left}
              x2={W - PLOT.right}
              y1={gy}
              y2={gy}
              stroke="var(--line-axis)"
              opacity={0.35}
            />
            <text x={PLOT.left - 6} y={gy + 3} textAnchor="end">
              {nice(y0 + t * (y1 - y0))}
            </text>
            <text x={gx} y={bottom + 14} textAnchor="middle">
              {nice(x0 + t * (x1 - x0))}
            </text>
          </g>
        );
      })}
      <text x={(PLOT.left + W - PLOT.right) / 2} y={PLOT.height - 6} textAnchor="middle" fontSize="11">
        {x}
      </text>
      <text transform={`translate(12 ${bottom / 2}) rotate(-90)`} textAnchor="middle" fontSize="11">
        {y}
      </text>
    </g>
  );
}

const scale = (domain: [number, number, number, number]) => {
  const [x0, x1, y0, y1] = domain;
  const bottom = PLOT.height - PLOT.bottom;
  return {
    x: (v: number) => PLOT.left + ((v - x0) / (x1 - x0 || 1)) * (W - PLOT.left - PLOT.right),
    y: (v: number) => bottom - ((v - y0) / (y1 - y0 || 1)) * (bottom - PLOT.top),
  };
};

const DASHES = [undefined, "7 4", "2 3", "9 3 2 3"];

function Lines({ panel, label }: { panel: Extract<Panel, { kind: "lines" }>; label: string }) {
  const all = panel.series.flatMap((s) => s.pts);
  const xs = all.map((p) => p[0]);
  const ys = all.map((p) => p[1]);
  const y0 = panel.yMin ?? Math.min(0, ...ys);
  const y1 = panel.yMax ?? Math.max(...ys, y0 + 1e-9) * 1.05;
  const domain: [number, number, number, number] = [Math.min(...xs), Math.max(...xs), y0, y1];
  const s = scale(domain);
  // dash patterns tell series apart without color, unless the scene already marks one as dashed
  const marked = panel.series.some((line) => line.dashed);
  const dash = (i: number) =>
    panel.series[i]!.dashed ? "7 4" : marked ? undefined : DASHES[i % DASHES.length];
  return (
    <>
      <ul className="text-ink-secondary m-0 mb-1 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 text-xs">
        {panel.series.map((line, i) => (
          <li key={i} className="flex items-center gap-1.5">
            <svg width="22" height="8" aria-hidden>
              <line
                x1="0"
                y1="4"
                x2="22"
                y2="4"
                stroke={COLOR[line.tone]}
                strokeWidth="2.5"
                strokeDasharray={dash(i)}
              />
            </svg>
            {line.name}
          </li>
        ))}
      </ul>
      <ScrollCanvas label={label}>
        <svg
          viewBox={`0 0 ${W} ${PLOT.height}`}
          className="block h-auto w-full"
          role="img"
          aria-label={label}
        >
          <Axes domain={domain} x={panel.x} y={panel.y} />
          {panel.series.map((line, i) => (
            <polyline
              key={i}
              fill="none"
              stroke={COLOR[line.tone]}
              strokeWidth={2.25}
              strokeDasharray={dash(i)}
              points={line.pts.map(([x, y]) => `${s.x(x)},${s.y(Math.min(y1, Math.max(y0, y)))}`).join(" ")}
            />
          ))}
          {panel.marker && (
            <g>
              <line
                x1={s.x(panel.marker.x)}
                x2={s.x(panel.marker.x)}
                y1={PLOT.top}
                y2={PLOT.height - PLOT.bottom}
                stroke="var(--ink-secondary)"
                strokeDasharray="3 3"
              />
              <text
                x={s.x(panel.marker.x) + (panel.marker.x > (domain[0] + domain[1]) / 2 ? -5 : 5)}
                y={PLOT.top + 10}
                textAnchor={panel.marker.x > (domain[0] + domain[1]) / 2 ? "end" : "start"}
                fontSize="11"
                fill="var(--ink-secondary)"
              >
                {panel.marker.label}
              </text>
            </g>
          )}
        </svg>
      </ScrollCanvas>
    </>
  );
}

function Scatter({ panel, label }: { panel: Extract<Panel, { kind: "scatter" }>; label: string }) {
  const s = scale(panel.domain);
  return (
    <ScrollCanvas label={label}>
      <svg viewBox={`0 0 ${W} ${PLOT.height}`} className="block h-auto w-full" role="img" aria-label={label}>
        <Axes domain={panel.domain} x={panel.x} y={panel.y} />
        {panel.segments?.map((g, i) => (
          <line
            key={i}
            x1={s.x(g.from[0])}
            y1={s.y(g.from[1])}
            x2={s.x(g.to[0])}
            y2={s.y(g.to[1])}
            stroke={COLOR[g.tone ?? "muted"]}
            strokeWidth={1.75}
            strokeDasharray={g.dashed ? "5 4" : undefined}
          />
        ))}
        {panel.dots.map((d, i) => {
          const x = s.x(d.x);
          const y = s.y(d.y);
          const color = COLOR[d.tone ?? "a"];
          return (
            <g key={i}>
              {d.shape === "square" ? (
                <rect x={x - 4.5} y={y - 4.5} width={9} height={9} fill={color} />
              ) : d.shape === "cross" ? (
                <path
                  d={`M${x - 5} ${y - 5} l10 10 M${x + 5} ${y - 5} l-10 10`}
                  stroke={color}
                  strokeWidth={2.5}
                />
              ) : (
                <circle cx={x} cy={y} r={4.5} fill={color} stroke="var(--surface-1)" strokeWidth={1} />
              )}
              {d.label && (
                <text x={x + 7} y={y - 6} fontSize="10.5" fill="var(--ink-secondary)">
                  {d.label}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </ScrollCanvas>
  );
}

function Cells({ panel, label }: { panel: Extract<Panel, { kind: "cells" }>; label: string }) {
  return (
    <div className="overflow-x-auto" role="region" aria-label={label} tabIndex={0}>
      <table className="border-separate border-spacing-1 text-xs">
        <tbody>
          {panel.rows.map((row, i) => (
            <tr key={i}>
              <th scope="row" className="text-ink-secondary pr-1 text-left font-normal whitespace-nowrap">
                {row.label}
              </th>
              {row.cells.map((c, j) => (
                <td
                  key={j}
                  className="text-ink min-w-7 rounded px-1.5 py-1 text-center font-mono tabular-nums"
                  style={{
                    background: wash(c.tone ?? "plain", Math.round(8 + 32 * (c.level ?? 0.5))),
                    border: `1px ${c.tone === "bad" ? "dashed" : "solid"} ${COLOR[c.tone ?? "plain"]}`,
                  }}
                >
                  {c.text}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function PanelView({ panel, label }: { panel: Panel; label: string }) {
  const name = panel.title ? `${label}: ${panel.title}` : label;
  return (
    <div>
      {panel.title && <p className="text-ink-muted m-0 mb-1 text-xs font-medium">{panel.title}</p>}
      {panel.kind === "flow" && <Flow panel={panel} label={name} />}
      {panel.kind === "bars" && <Bars panel={panel} />}
      {panel.kind === "table" && <Table panel={panel} label={name} />}
      {panel.kind === "lines" && <Lines panel={panel} label={name} />}
      {panel.kind === "scatter" && <Scatter panel={panel} label={name} />}
      {panel.kind === "cells" && <Cells panel={panel} label={name} />}
    </div>
  );
}
