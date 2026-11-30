"use client";
import { useMemo, useState } from "react";
import {
  SceneShell,
  Slider,
  Segmented,
  Toggle,
  ActionButton,
  Stat,
  type SceneProps,
} from "../runtime/scene-shell";
import { Plot2D, FnLine, LegendItem } from "../engines/plot2d";
import { Series } from "../engines/distribution";
import { SOURCES, runningMean, type SourceId } from "../lib/stats";

const MAX = 2000;
const PATHS = 4;
const COLORS = ["var(--series-1)", "var(--series-2)", "var(--series-3)", "var(--series-7)"];
const DASHES = [undefined, "7 3", "2 3", "10 3 2 3"];
const WINDOW: Record<SourceId, [number, number]> = { coin: [0, 1], die: [1, 6], heavy: [-6, 6] };

export default function LlnConvergence({ spec }: SceneProps) {
  const [source, setSource] = useState<SourceId>("coin");
  const [n, setN] = useState(500);
  const [seed, setSeed] = useState(12);
  const [band, setBand] = useState(true);
  const info = SOURCES[source];
  const paths = useMemo(
    () => Array.from({ length: PATHS }, (_, i) => runningMean(source, MAX, seed + 31 * i)),
    [source, seed],
  );
  const edge = (sign: 1 | -1) => (k: number) =>
    k < 1 || info.sd === null ? Number.NaN : info.mean! + (sign * 2 * info.sd) / Math.sqrt(k);
  const [lo, hi] = WINDOW[source];
  // draw every point early on, then thin out, so the path stays cheap
  const thin = (path: number[]) =>
    path
      .slice(0, n)
      .map((v, i): [number, number] => [i + 1, v])
      .filter(([k]) => k <= 100 || k % Math.ceil(n / 400) === 0 || k === n);

  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setSource("coin");
        setN(500);
        setSeed(12);
        setBand(true);
      }}
      controls={
        <>
          <ActionButton primary onClick={() => setSeed((s) => s + 101)}>
            New sequences
          </ActionButton>
          <Segmented
            label="Source"
            value={source}
            onChange={setSource}
            options={[
              { value: "coin", label: "Coin" },
              { value: "die", label: "Die" },
              { value: "heavy", label: "Heavy tails" },
            ]}
          />
          <Slider label="Observations" value={n} min={20} max={MAX} step={20} onChange={setN} />
          <Toggle label="Show the ±2 standard error band" checked={band} onChange={setBand} />
        </>
      }
      readout={
        <>
          <Stat label="True mean" value={info.mean === null ? "does not exist" : info.mean} />
          {paths.map((p, i) => (
            <Stat key={i} label={`Sequence ${i + 1} at ${n}`} value={p[n - 1]!.toFixed(3)} />
          ))}
          <Stat
            label="Two standard errors"
            value={info.sd === null ? "none" : ((2 * info.sd) / Math.sqrt(n)).toFixed(3)}
          />
        </>
      }
    >
      <Plot2D
        domain={{ x: [0, n], y: [lo, hi] }}
        height={380}
        ticks={source === "die" ? 5 : 4}
        xLabel="number of observations"
        yLabel={info.label.startsWith("Coin") ? "share of heads" : "running average"}
        ariaLabel={`Running averages of ${PATHS} sequences of up to ${n} observations. Values outside the window are not shown.`}
      >
        {info.mean !== null && <FnLine f={() => info.mean!} color="var(--ink-primary)" width={1.5} />}
        {band && info.sd !== null && (
          <>
            <FnLine f={edge(1)} color="var(--ink-muted)" dash="4 4" width={1.5} samples={300} />
            <FnLine f={edge(-1)} color="var(--ink-muted)" dash="4 4" width={1.5} samples={300} />
          </>
        )}
        {paths.map((p, i) => (
          <Series key={i} points={thin(p)} color={COLORS[i]} dash={DASHES[i]} width={1.5} />
        ))}
      </Plot2D>
      <div className="flex flex-wrap gap-4 px-2 pt-1">
        {COLORS.map((c, i) => (
          <LegendItem key={c} color={c} dash={!!DASHES[i]} label={`Sequence ${i + 1}`} />
        ))}
        {info.mean !== null && <LegendItem color="var(--ink-primary)" label="True mean" />}
        {info.sd !== null && band && <LegendItem color="var(--ink-muted)" label="±2 standard errors" dash />}
      </div>
    </SceneShell>
  );
}
