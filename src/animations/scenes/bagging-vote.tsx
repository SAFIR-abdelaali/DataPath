"use client";
import { useCallback, useMemo, useState } from "react";
import {
  SceneShell,
  Slider,
  Segmented,
  Toggle,
  ActionButton,
  Stat,
  type SceneProps,
} from "../runtime/scene-shell";
import { Plot2D, LabeledPoints, Regions, ClassLegend, CLASS_COLOR, useScales } from "../engines/plot2d";
import { moons } from "../lib/data";
import { fitForest, treeProba, treeRects, type TreeNode } from "../lib/models";

const DATA = moons(110, 77, 0.16);
const MAX_TREES = 60;

function TreeOutlines({ trees }: { trees: TreeNode[] }) {
  const { sx, sy } = useScales();
  return (
    <g aria-hidden>
      {trees.map((t, k) =>
        treeRects(t)
          .filter((r) => r.p1 >= 0.5)
          .map((r, i) => (
            <rect
              key={`${k}-${i}`}
              x={sx(r.x0)}
              y={sy(r.y1)}
              width={sx(r.x1) - sx(r.x0)}
              height={sy(r.y0) - sy(r.y1)}
              fill="none"
              stroke={CLASS_COLOR[1]}
              strokeOpacity={0.35}
              strokeWidth={1}
            />
          )),
      )}
    </g>
  );
}

export default function BaggingVote({ spec }: SceneProps) {
  const [n, setN] = useState(1);
  const [maxFeatures, setMaxFeatures] = useState<"1" | "2">("1");
  const [seed, setSeed] = useState(1);
  const [outlines, setOutlines] = useState(false);

  const forest = useMemo(
    () => fitForest(DATA, MAX_TREES, { maxFeatures: Number(maxFeatures), seed }),
    [maxFeatures, seed],
  );
  const trees = forest.trees.slice(0, n);
  const proba = useCallback(
    (q: { x: number; y: number }) => trees.reduce((s, t) => s + treeProba(t, q), 0) / trees.length,
    [trees],
  );

  // disagreement: mean over a grid of the variance of individual tree votes (0 = all agree)
  const spread = useMemo(() => {
    if (n < 2) return null;
    let acc = 0;
    let cells = 0;
    for (let i = 0; i < 12; i++)
      for (let j = 0; j < 12; j++) {
        const q = { x: (i + 0.5) / 12, y: (j + 0.5) / 12 };
        const votes = trees.map((t) => (treeProba(t, q) >= 0.5 ? 1 : 0));
        const m = votes.reduce((s: number, v) => s + v, 0) / votes.length;
        acc += m * (1 - m);
        cells++;
      }
    return acc / cells;
  }, [trees, n]);

  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setN(1);
        setSeed(1);
      }}
      controls={
        <>
          <Slider label="Number of trees" value={n} min={1} max={MAX_TREES} onChange={setN} />
          <Segmented
            label="max_features per split"
            value={maxFeatures}
            onChange={setMaxFeatures}
            options={[
              { value: "1", label: "1 (random forest)" },
              { value: "2", label: "All (bagging)" },
            ]}
          />
          <Toggle label="Outline individual trees (first 8)" checked={outlines} onChange={setOutlines} />
          <ActionButton onClick={() => setSeed((s) => s + 1)}>New bootstrap draws</ActionButton>
        </>
      }
      readout={
        <>
          <Stat label="Trees averaged" value={n} />
          <Stat label="Tree disagreement" value={spread === null ? "n/a (1 tree)" : spread.toFixed(3)} />
          <p className="text-ink-muted m-0 font-sans text-[11px]">
            One tree is jagged; the average is smooth. With 1 feature per split, trees disagree more, and the
            average gains more.
          </p>
        </>
      }
    >
      <Plot2D
        xLabel="feature 1"
        yLabel="feature 2"
        ariaLabel="Averaged decision regions of a forest of trees on noisy moons"
      >
        <Regions proba={proba} res={44} />
        {outlines && <TreeOutlines trees={trees.slice(0, 8)} />}
        <LabeledPoints points={DATA} r={3.5} />
      </Plot2D>
      <ClassLegend />
    </SceneShell>
  );
}
