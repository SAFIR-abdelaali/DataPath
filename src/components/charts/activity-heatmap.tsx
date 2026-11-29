"use client";
import { useState } from "react";
import type { HeatCell } from "@/lib/progress/derive";

const DAY_FORMAT = new Intl.DateTimeFormat("en", {
  weekday: "short",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});
const MONTH_FORMAT = new Intl.DateTimeFormat("en", { month: "short", timeZone: "UTC" });
const asDate = (day: string) => new Date(`${day}T00:00:00Z`);
const describe = (c: HeatCell) =>
  `${DAY_FORMAT.format(asDate(c.day))}: ${c.count === 0 ? "no activity" : `${c.count} module${c.count === 1 ? "" : "s"}`}`;

/** Calendar heatmap: one sequential (blue) ramp, 2px gaps, hover readout and a table view. */
export function ActivityHeatmap({ weeks }: { weeks: HeatCell[][] }) {
  const [hover, setHover] = useState<HeatCell | null>(null);
  const active = weeks.flat().filter((c) => c.count > 0);
  const size = 14;
  const gap = 2;
  const left = 28;
  const top = 16;
  const width = left + weeks.length * (size + gap);
  const height = top + 7 * (size + gap);

  return (
    <div>
      <div className="overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          width={width}
          height={height}
          className="block h-auto max-w-full"
          role="img"
          aria-label={`Study activity over ${weeks.length} weeks: ${active.length} active days`}
          onMouseLeave={() => setHover(null)}
        >
          {[0, 2, 4].map((d) => (
            <text
              key={d}
              x={left - 6}
              y={top + d * (size + gap) + 11}
              textAnchor="end"
              className="fill-[var(--ink-muted)] text-[9px]"
            >
              {["Mon", "", "Wed", "", "Fri"][d]}
            </text>
          ))}
          {weeks.map((week, w) => {
            const month = MONTH_FORMAT.format(asDate(week[0]!.day));
            const first = w === 0 || month !== MONTH_FORMAT.format(asDate(weeks[w - 1]![0]!.day));
            return (
              <g key={week[0]!.day} transform={`translate(${left + w * (size + gap)} 0)`}>
                {first && w < weeks.length - 1 && (
                  <text y={10} className="fill-[var(--ink-muted)] text-[9px]">
                    {month}
                  </text>
                )}
                {week.map((c, d) =>
                  c.future ? null : (
                    <rect
                      key={c.day}
                      y={top + d * (size + gap)}
                      width={size}
                      height={size}
                      rx={3}
                      fill={`var(--seq-${c.level})`}
                      stroke={hover?.day === c.day ? "var(--ink-primary)" : "none"}
                      strokeWidth={1.5}
                      onMouseEnter={() => setHover(c)}
                    >
                      <title>{describe(c)}</title>
                    </rect>
                  ),
                )}
              </g>
            );
          })}
        </svg>
      </div>
      <div className="text-ink-muted mt-2 flex flex-wrap items-center justify-between gap-3 text-xs">
        <span className="min-h-5">{hover ? describe(hover) : "Hover a day for its count."}</span>
        <span className="flex items-center gap-1" aria-hidden>
          Less
          {[0, 1, 2, 3, 4].map((l) => (
            <span key={l} className="size-3 rounded-[3px]" style={{ background: `var(--seq-${l})` }} />
          ))}
          More
        </span>
      </div>
      <details className="mt-2 text-sm">
        <summary className="text-ink-secondary cursor-pointer text-xs">View as table</summary>
        {active.length === 0 ? (
          <p className="text-ink-muted text-xs">No activity recorded yet.</p>
        ) : (
          <table className="text-xs">
            <thead>
              <tr>
                <th scope="col">Day</th>
                <th scope="col">Modules studied</th>
              </tr>
            </thead>
            <tbody>
              {[...active].reverse().map((c) => (
                <tr key={c.day}>
                  <th scope="row" className="font-normal">
                    {DAY_FORMAT.format(asDate(c.day))}
                  </th>
                  <td>{c.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </details>
    </div>
  );
}
