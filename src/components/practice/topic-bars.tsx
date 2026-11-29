"use client";
import { useState } from "react";
import { Meter } from "@/components/ui/meter";
import { Button } from "@/components/ui/button";

export interface TopicBar {
  label: string;
  score: number;
  total: number;
}

/** Bars drawn in the chart; the table always lists every topic. */
const SHOWN = 8;

const number = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1));

/**
 * Credit earned per topic, weakest first. One series, so no legend; every bar is labelled with its
 * value, and the same numbers are available as a table.
 */
export function TopicBars({ topics, heading }: { topics: TopicBar[]; heading: string }) {
  const [table, setTable] = useState(false);
  const percent = (t: TopicBar) => Math.round((100 * t.score) / t.total);
  return (
    <section aria-labelledby="topics-h" className="border-line bg-surface-1 rounded-lg border p-4">
      <div className="flex items-center justify-between gap-3">
        <h3 id="topics-h" className="m-0 text-base">
          {heading}
        </h3>
        <Button variant="ghost" size="sm" aria-pressed={table} onClick={() => setTable((t) => !t)}>
          {table ? "Show as chart" : "Show as table"}
        </Button>
      </div>
      {table ? (
        <table className="m-0 mt-2 w-full text-sm">
          <thead>
            <tr>
              <th scope="col">Topic</th>
              <th scope="col">Credit</th>
              <th scope="col">Score</th>
            </tr>
          </thead>
          <tbody>
            {topics.map((t) => (
              <tr key={t.label}>
                <th scope="row" className="font-normal">
                  {t.label}
                </th>
                <td className="font-mono tabular-nums">
                  {number(t.score)} of {t.total}
                </td>
                <td className="font-mono tabular-nums">{percent(t)}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <ul className="m-0 mt-2 list-none p-0">
          {topics.slice(0, SHOWN).map((t) => (
            <li
              key={t.label}
              className="grid grid-cols-[minmax(0,10rem)_minmax(0,1fr)_4.5rem] items-center gap-3 py-1.5 text-sm sm:grid-cols-[minmax(0,16rem)_minmax(0,1fr)_4.5rem]"
            >
              <span className="text-ink-secondary">{t.label}</span>
              <Meter value={percent(t)} max={100} tone="series" label={`${t.label} score`} className="h-2" />
              <span className="text-ink text-right font-mono text-xs tabular-nums">
                {number(t.score)}/{t.total}
              </span>
            </li>
          ))}
        </ul>
      )}
      {!table && topics.length > SHOWN && (
        <p className="text-ink-muted m-0 mt-2 text-xs">
          The {SHOWN} weakest of {topics.length} topics. The table lists all of them.
        </p>
      )}
    </section>
  );
}
