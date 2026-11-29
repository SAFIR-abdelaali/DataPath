import { Meter } from "@/components/ui/meter";

export interface TopicScore {
  topic: string;
  /** Mastery in [0, 1]. */
  mastery: number;
}

const R = 92;
const CX = 170;
const CY = 120;

/** Splits a long axis label over two lines at the space nearest its middle. */
function lines(label: string): string[] {
  if (label.length <= 12) return [label];
  const spaces = [...label.matchAll(/ /g)].map((m) => m.index);
  if (!spaces.length) return [label];
  const middle = label.length / 2;
  const at = spaces.reduce((best, i) => (Math.abs(i - middle) < Math.abs(best - middle) ? i : best));
  return [label.slice(0, at), label.slice(at + 1)];
}

const point = (i: number, n: number, r: number) => {
  const a = (i / n) * Math.PI * 2 - Math.PI / 2;
  return [CX + r * Math.cos(a), CY + r * Math.sin(a)] as const;
};

/**
 * Weak-topic view. With five or more topics it draws a radar (one series, so no legend) beside the
 * weakest-first list; with fewer, a radar would be misleading, so only the list is shown.
 */
export function TopicMastery({ topics }: { topics: TopicScore[] }) {
  const ranked = [...topics].sort((a, b) => a.mastery - b.mastery);
  const n = topics.length;
  return (
    <div className="grid items-center gap-4 md:grid-cols-2">
      {n >= 5 && (
        <svg
          viewBox="-36 -10 412 262"
          className="block h-auto w-full"
          role="img"
          aria-label={`Radar of mastery across ${n} topics. Weakest: ${ranked[0]!.topic}.`}
        >
          {[0.25, 0.5, 0.75, 1].map((k) => (
            <polygon
              key={k}
              points={topics.map((_, i) => point(i, n, R * k).join(",")).join(" ")}
              fill="none"
              stroke="var(--line-grid)"
            />
          ))}
          {topics.map((t, i) => {
            const [x, y] = point(i, n, R);
            const [lx, ly] = point(i, n, R + 14);
            return (
              <g key={t.topic}>
                <line x1={CX} y1={CY} x2={x} y2={y} stroke="var(--line-grid)" />
                <text
                  y={ly + 3 - (lines(t.topic).length - 1) * 6}
                  textAnchor={Math.abs(lx - CX) < 12 ? "middle" : lx > CX ? "start" : "end"}
                  className="fill-[var(--ink-secondary)] text-[11px]"
                >
                  {lines(t.topic).map((line, k) => (
                    <tspan key={line} x={lx} dy={k ? 12 : 0}>
                      {line}
                    </tspan>
                  ))}
                </text>
              </g>
            );
          })}
          <polygon
            points={topics.map((t, i) => point(i, n, R * t.mastery).join(",")).join(" ")}
            fill="var(--series-1)"
            fillOpacity={0.12}
            stroke="var(--series-1)"
            strokeWidth={2}
            strokeLinejoin="round"
          />
          {topics.map((t, i) => {
            const [x, y] = point(i, n, R * t.mastery);
            return (
              <circle
                key={t.topic}
                cx={x}
                cy={y}
                r={4}
                fill="var(--series-1)"
                stroke="var(--surface-1)"
                strokeWidth={2}
              >
                <title>{`${t.topic}: ${Math.round(t.mastery * 100)}%`}</title>
              </circle>
            );
          })}
        </svg>
      )}
      <ol className="m-0 list-none p-0">
        {ranked.map((t) => (
          <li
            key={t.topic}
            className="grid grid-cols-[minmax(0,9rem)_minmax(0,1fr)_3rem] items-center gap-3 py-1 text-sm"
          >
            <span className="text-ink-secondary truncate">{t.topic}</span>
            <Meter value={Math.round(t.mastery * 100)} max={100} tone="series" label={`${t.topic} mastery`} />
            <span className="text-ink text-right font-mono text-xs tabular-nums">
              {Math.round(t.mastery * 100)}%
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
