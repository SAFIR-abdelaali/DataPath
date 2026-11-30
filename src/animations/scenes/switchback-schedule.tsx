"use client";
import { useState } from "react";
import {
  SceneShell,
  Slider,
  Toggle,
  ActionButton,
  Stat,
  ScrollCanvas,
  type SceneProps,
} from "../runtime/scene-shell";
import { switchback } from "../lib/inference";

const HOURS = 96;

export default function SwitchbackSchedule({ spec }: SceneProps) {
  const [period, setPeriod] = useState(6);
  const [carry, setCarry] = useState(2);
  const [drop, setDrop] = useState(false);
  const [seed, setSeed] = useState(7);
  const s = switchback(period, carry, drop, seed, HOURS);
  const kept = s.rows.filter((r) => !r.dropped).length;
  const w = 24;
  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setPeriod(6);
        setCarry(2);
        setDrop(false);
        setSeed(7);
      }}
      controls={
        <>
          <Slider label="Period length (hours)" value={period} min={1} max={24} onChange={setPeriod} />
          <Slider label="Carryover (hours)" value={carry} min={0} max={8} onChange={setCarry} />
          <Toggle label="Drop the carryover hours" checked={drop} onChange={setDrop} />
          <ActionButton primary onClick={() => setSeed((v) => v + 1)}>
            New random schedule
          </ActionButton>
        </>
      }
      readout={
        <>
          <Stat label="Periods" value={s.blocks.length} />
          <Stat label="Data kept" value={`${Math.round((100 * kept) / HOURS)}%`} />
          <Stat
            label="Expected estimate"
            value={Number.isNaN(s.expected) ? "no data left" : s.expected.toFixed(2)}
          />
          <Stat label="True effect" value="1.00" />
        </>
      }
    >
      <ScrollCanvas label="Four days of hourly slots">
        <svg
          viewBox="0 0 600 190"
          className="block h-auto w-full min-w-[32rem]"
          role="img"
          aria-label={`${s.blocks.length} periods of ${period} hours; ${Math.round((100 * kept) / HOURS)}% of hours kept`}
        >
          {s.rows.map((r, h) => {
            const x = 12 + (h % 24) * w;
            const y = 8 + Math.floor(h / 24) * 40;
            const carried = r.effective !== r.variant || h % period < carry;
            return (
              <g key={h} opacity={r.dropped ? 0.3 : 1}>
                <rect
                  x={x}
                  y={y}
                  width={w - 2}
                  height={30}
                  rx={3}
                  fill={r.variant ? "var(--series-2)" : "var(--series-1)"}
                  stroke={h % period === 0 ? "var(--ink-primary)" : "none"}
                  strokeWidth={1.5}
                />
                <text
                  x={x + (w - 2) / 2}
                  y={y + 19}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill="var(--surface-0)"
                >
                  {r.variant ? "B" : "A"}
                </text>
                {carried && h >= period && (
                  <path
                    d={`M${x},${y + 30}L${x + w - 2},${y}`}
                    stroke="var(--ink-primary)"
                    strokeWidth={1.5}
                  />
                )}
              </g>
            );
          })}
          <text x={12} y={182} fontSize="11" fill="var(--ink-secondary)">
            Rows are days. Outlined: a period starts. Slash: carryover hour. Faded: dropped.
          </text>
        </svg>
      </ScrollCanvas>
    </SceneShell>
  );
}
