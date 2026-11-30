"use client";
import { useMemo, useState } from "react";
import { SceneShell, Slider, Segmented, ActionButton, Stat, type SceneProps } from "../runtime/scene-shell";
import { Plot2D } from "../engines/plot2d";
import { ClusterPoints } from "../engines/plot2d/cluster-points";
import { groupShape, pca, threeGroups, tsne } from "../lib/ml-unsup";

const DATA = threeGroups();
const ROWS = DATA.map((d) => d.x);
const LABELS = DATA.map((d) => d.label);
const PERPLEXITIES = [2, 5, 10, 20, 30];

export default function TsneVsPca({ spec }: SceneProps) {
  const [view, setView] = useState<"pca" | "tsne">("pca");
  const [level, setLevel] = useState(3);
  const [seed, setSeed] = useState(1);
  const perplexity = PERPLEXITIES[level]!;

  const linear = useMemo(() => pca(ROWS).scores.map((s) => ({ x: s[0]!, y: s[1]! })), []);
  const embedded = useMemo(
    () => (view === "tsne" ? tsne(ROWS, perplexity, seed) : null),
    [view, perplexity, seed],
  );
  const points = embedded ?? linear;
  const truth = useMemo(() => groupShape(ROWS, LABELS), []);
  const map = groupShape(
    points.map((p) => [p.x, p.y]),
    LABELS,
  );
  // one scale for both axes, so distances in the picture are not stretched
  const mid = (v: number[]) => (Math.min(...v) + Math.max(...v)) / 2;
  const reach =
    0.55 *
    Math.max(
      ...(["x", "y"] as const).map(
        (a) => Math.max(...points.map((p) => p[a])) - Math.min(...points.map((p) => p[a])),
      ),
    );
  const half = 2 * Math.ceil((reach + 1) / 2);
  const cx = Math.round(mid(points.map((p) => p.x)));
  const cy = Math.round(mid(points.map((p) => p.y)));

  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setView("pca");
        setLevel(3);
        setSeed(1);
      }}
      controls={
        <>
          <Segmented
            label="Map"
            value={view}
            onChange={setView}
            options={[
              { value: "pca", label: "PCA" },
              { value: "tsne", label: "t-SNE" },
            ]}
          />
          {view === "tsne" && (
            <>
              <Slider
                label="Perplexity"
                value={level}
                min={0}
                max={PERPLEXITIES.length - 1}
                onChange={setLevel}
                format={(v) => String(PERPLEXITIES[v])}
              />
              <ActionButton onClick={() => setSeed((s) => s + 1)}>New random start</ActionButton>
            </>
          )}
        </>
      }
      readout={
        <>
          <p className="text-ink-muted m-0">Original 10-D, then this map</p>
          <Stat
            label="Gap 1–3 over gap 1–2"
            value={`${truth.gapRatio.toFixed(1)} → ${map.gapRatio.toFixed(1)}`}
          />
          <Stat
            label="Spread of 3 over 1"
            value={`${truth.spreadRatio.toFixed(1)} → ${map.spreadRatio.toFixed(1)}`}
          />
        </>
      }
    >
      <div className="mx-auto max-w-[28rem]">
        <Plot2D
          domain={{ x: [cx - half, cx + half], y: [cy - half, cy + half] }}
          width={440}
          height={418}
          ticks={4}
          ariaLabel={`${view === "pca" ? "PCA" : "t-SNE"} map of three groups. Group 3 appears ${map.gapRatio.toFixed(1)} times as far from group 1 as group 2 is.`}
        >
          <ClusterPoints points={points} labels={LABELS} r={6} />
        </Plot2D>
      </div>
    </SceneShell>
  );
}
