"use client";
import { useState } from "react";
import { SceneShell, Slider, Stat, type SceneProps } from "../runtime/scene-shell";
import { judge, type Verdict } from "../lib/inference";

const MARK: Record<Verdict, string> = { pass: "✓ pass", fail: "✕ fail", inconclusive: "? unclear" };

export default function GuardrailDashboard({ spec }: SceneProps) {
  const [primary, setPrimary] = useState(2);
  const [revenue, setRevenue] = useState(-0.5);
  const [load, setLoad] = useState(1);
  const [n, setN] = useState(100000);
  const rows = [
    {
      name: "Conversion (primary)",
      change: primary,
      limit: 0,
      limitText: "above 0%",
      ...judge(primary, 150, n, 0, true),
    },
    {
      name: "Revenue per user",
      change: revenue,
      limit: -1,
      limitText: "above −1%",
      ...judge(revenue, 100, n, -1, true),
    },
    {
      name: "Page load time",
      change: load,
      limit: 3,
      limitText: "below +3%",
      ...judge(load, 60, n, 3, false),
    },
  ];
  const overall = rows.some((r) => r.verdict === "fail")
    ? "Do not ship: a limit is clearly broken"
    : rows.every((r) => r.verdict === "pass")
      ? "Ship: the primary metric rose and guardrails hold"
      : "Not decided: collect more data or revisit the change";
  const pct = (v: number) => `${v > 0 ? "+" : ""}${v.toFixed(1)}%`;
  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setPrimary(2);
        setRevenue(-0.5);
        setLoad(1);
        setN(100000);
      }}
      controls={
        <>
          <Slider
            label="Change in conversion"
            value={primary}
            min={-3}
            max={6}
            step={0.25}
            onChange={setPrimary}
            format={pct}
          />
          <Slider
            label="Change in revenue"
            value={revenue}
            min={-5}
            max={3}
            step={0.25}
            onChange={setRevenue}
            format={pct}
          />
          <Slider
            label="Change in page load time"
            value={load}
            min={-2}
            max={8}
            step={0.25}
            onChange={setLoad}
            format={pct}
          />
          <Slider
            label="Users per group"
            value={n}
            min={10000}
            max={1000000}
            step={10000}
            onChange={setN}
            format={(v) => v.toLocaleString("en-US")}
          />
        </>
      }
      readout={<Stat label="Decision" value={overall.split(":")[0]} />}
    >
      <table className="text-ink w-full text-left text-sm">
        <thead>
          <tr className="text-ink-muted text-xs">
            <th scope="col" className="p-2 font-medium">
              Metric and limit
            </th>
            <th scope="col" className="p-2 font-medium">
              Change, 95% interval
            </th>
            <th scope="col" className="p-2 font-medium">
              Result
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.name} className="border-line border-t align-top">
              <th scope="row" className="p-2 font-medium">
                {r.name}
                <span className="text-ink-muted block text-xs font-normal">must be {r.limitText}</span>
              </th>
              <td className="p-2 font-mono">
                {pct(r.change)}
                <span className="text-ink-secondary block text-xs">{`${pct(r.lo)} to ${pct(r.hi)}`}</span>
              </td>
              <td className="p-2 font-semibold whitespace-nowrap">{MARK[r.verdict]}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-ink m-0 p-2 text-sm font-semibold" aria-live="polite">
        {overall}
      </p>
      <p className="text-ink-secondary m-0 px-2 text-xs">
        Limits were fixed before the test. The numbers are invented for illustration.
      </p>
    </SceneShell>
  );
}
