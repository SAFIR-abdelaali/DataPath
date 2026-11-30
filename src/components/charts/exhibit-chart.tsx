"use client";
import { useEffect, useId, useRef, useState } from "react";
import { scaleLinear } from "d3-scale";
import { Button } from "@/components/ui/button";

export interface ExhibitChartData {
  title: string;
  /** Name of the column along the x axis. */
  x: string;
  labels: string[];
  /** One y axis: every series must share a unit. At most three (the all-pairs colour limit). */
  series: { name: string; values: number[] }[];
}

const H = 220;
const PAD = { top: 10, right: 12, bottom: 26, left: 44 };
const COLOR = ["var(--series-1)", "var(--series-2)", "var(--series-3)"];
const DASH = [undefined, "6 4", "2 3"];
const format = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 2 });

/** A small line chart with a legend, a crosshair tooltip (pointer and arrow keys) and a table view. */
export function ExhibitChart({ data }: { data: ExhibitChartData }) {
  const [width, setWidth] = useState(0);
  const [at, setAt] = useState<number | null>(null);
  const [table, setTable] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const help = useId();
  const series = data.series.slice(0, 3);
  const n = data.labels.length;

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry!.contentRect.width));
    observer.observe(el);
    return () => observer.disconnect();
  }, [table]);

  const all = series.flatMap((s) => s.values);
  const x = scaleLinear()
    .domain([0, Math.max(1, n - 1)])
    .range([PAD.left, Math.max(PAD.left + 1, width - PAD.right)]);
  const y = scaleLinear()
    .domain([Math.min(...all), Math.max(...all)])
    .nice(4)
    .range([H - PAD.bottom, PAD.top]);
  // label every k-th x value, so that labels never collide
  const every = Math.max(1, Math.ceil(n / Math.max(2, Math.floor((width - PAD.left) / 56))));

  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        {series.length > 1 && (
          <ul className="m-0 flex list-none flex-wrap gap-4 p-0 text-xs" aria-label="Legend">
            {series.map((s, i) => (
              <li key={s.name} className="text-ink-secondary flex items-center gap-1.5">
                <svg width="20" height="8" aria-hidden>
                  <line
                    x1="0"
                    y1="4"
                    x2="20"
                    y2="4"
                    stroke={COLOR[i]}
                    strokeWidth="2"
                    strokeDasharray={DASH[i]}
                  />
                </svg>
                {s.name}
              </li>
            ))}
          </ul>
        )}
        <Button
          variant="ghost"
          size="sm"
          className="ml-auto"
          aria-pressed={table}
          onClick={() => setTable((t) => !t)}
        >
          {table ? "Show as chart" : "Show as table"}
        </Button>
      </div>
      {table ? (
        <div className="max-h-72 overflow-auto" role="region" aria-label={`${data.title} data`} tabIndex={0}>
          <table className="m-0 w-full text-sm">
            <thead>
              <tr>
                <th scope="col">{data.x}</th>
                {series.map((s) => (
                  <th scope="col" key={s.name}>
                    {s.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.labels.map((label, i) => (
                <tr key={label}>
                  <th scope="row" className="font-normal">
                    {label}
                  </th>
                  {series.map((s) => (
                    <td key={s.name} className="font-mono tabular-nums">
                      {format(s.values[i]!)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div ref={box} className="relative" style={{ height: H }}>
          {width > 0 && (
            <svg
              width={width}
              height={H}
              className="block touch-pan-y"
              role="group"
              tabIndex={0}
              aria-label={`Line chart: ${data.title}`}
              aria-describedby={help}
              onPointerMove={(e) => {
                const px = e.clientX - e.currentTarget.getBoundingClientRect().left;
                setAt(Math.max(0, Math.min(n - 1, Math.round(x.invert(px)))));
              }}
              onPointerLeave={() => setAt(null)}
              onBlur={() => setAt(null)}
              onKeyDown={(e) => {
                const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
                if (!step) return;
                e.preventDefault();
                setAt((i) => Math.max(0, Math.min(n - 1, i === null ? (step > 0 ? 0 : n - 1) : i + step)));
              }}
            >
              {y.ticks(4).map((t) => (
                <g key={t}>
                  <line x1={PAD.left} x2={width - PAD.right} y1={y(t)} y2={y(t)} stroke="var(--line-grid)" />
                  <text
                    x={PAD.left - 6}
                    y={y(t) + 3}
                    textAnchor="end"
                    className="fill-[var(--ink-muted)] text-[11px] tabular-nums"
                  >
                    {format(t)}
                  </text>
                </g>
              ))}
              {data.labels.map((label, i) =>
                i % every ? null : (
                  <text
                    key={label}
                    x={x(i)}
                    y={H - 8}
                    textAnchor={i === 0 ? "start" : i === n - 1 ? "end" : "middle"}
                    className="fill-[var(--ink-muted)] text-[11px]"
                  >
                    {label}
                  </text>
                ),
              )}
              {at !== null && (
                <line x1={x(at)} x2={x(at)} y1={PAD.top} y2={H - PAD.bottom} stroke="var(--line-axis)" />
              )}
              {series.map((s, k) => (
                <polyline
                  key={s.name}
                  points={s.values.map((v, i) => `${x(i)},${y(v)}`).join(" ")}
                  fill="none"
                  stroke={COLOR[k]}
                  strokeWidth={2}
                  strokeDasharray={DASH[k]}
                  strokeLinejoin="round"
                />
              ))}
              {at !== null &&
                series.map((s, k) => (
                  <circle
                    key={s.name}
                    cx={x(at)}
                    cy={y(s.values[at]!)}
                    r={4.5}
                    fill={COLOR[k]}
                    stroke="var(--surface-1)"
                    strokeWidth={2}
                  />
                ))}
            </svg>
          )}
          {at !== null && (
            <div
              className="border-line bg-surface-2 pointer-events-none absolute top-1 rounded-md border px-2 py-1 text-xs shadow-lg"
              style={x(at) > width / 2 ? { right: width - x(at) + 8 } : { left: x(at) + 8 }}
            >
              <p className="text-ink m-0 font-semibold">{data.labels[at]}</p>
              {series.map((s) => (
                <p key={s.name} className="text-ink-secondary m-0">
                  {s.name}: <span className="text-ink font-mono">{format(s.values[at]!)}</span>
                </p>
              ))}
            </div>
          )}
          <p role="status" className="sr-only">
            {at !== null &&
              `${data.labels[at]}: ${series.map((s) => `${s.name} ${format(s.values[at]!)}`).join(", ")}`}
          </p>
          <p id={help} className="sr-only">
            Use the left and right arrow keys to read values, or switch to the table.
          </p>
        </div>
      )}
    </div>
  );
}
