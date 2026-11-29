"use client";
import { useMemo, useState } from "react";
import { SceneShell, Segmented, Slider, type SceneProps } from "../runtime/scene-shell";
import { Plot2D, LabeledPoints, Regions, ClassLegend } from "../engines/plot2d";
import { blobs, moons, rings, rng, type LPt, type Pt } from "../lib/data";
import { fitLogistic, knnProba, growTree, treeProba, fitForest, trainAccuracy, sigmoid } from "../lib/models";

type DatasetId = "linear" | "moons" | "rings" | "xor";

function xor(n: number, seed: number, noise: number): LPt[] {
  const r = rng(seed);
  return Array.from({ length: n }, () => {
    const x = r();
    const y = r();
    const flip = r() < noise;
    const label = ((x > 0.5 !== y > 0.5) !== flip ? 1 : 0) as 0 | 1;
    return { x, y, label };
  });
}

function makeData(id: DatasetId, n: number, seed: number, noise: number): LPt[] {
  if (id === "linear") return blobs(n, seed, 0.1 + noise * 0.4);
  if (id === "moons") return moons(n, seed, 0.03 + noise * 0.4);
  if (id === "rings") return rings(n, seed, 0.02 + noise * 0.25);
  return xor(n, seed, noise * 0.5);
}

/** Gaussian Naive Bayes with per-class, per-feature variances. */
function fitGaussianNB(pts: LPt[]) {
  const stats = [0, 1].map((c) => {
    const s = pts.filter((p) => p.label === c);
    const m = (k: "x" | "y") => s.reduce((a, p) => a + p[k], 0) / s.length;
    const v = (k: "x" | "y", mu: number) => s.reduce((a, p) => a + (p[k] - mu) ** 2, 0) / s.length + 1e-3;
    const mx = m("x");
    const my = m("y");
    return { prior: s.length / pts.length, mx, my, vx: v("x", mx), vy: v("y", my) };
  });
  const logLik = (q: Pt, c: (typeof stats)[number]) =>
    Math.log(c.prior) -
    (q.x - c.mx) ** 2 / (2 * c.vx) -
    0.5 * Math.log(c.vx) -
    (q.y - c.my) ** 2 / (2 * c.vy) -
    0.5 * Math.log(c.vy);
  return (q: Pt) => sigmoid(logLik(q, stats[1]!) - logLik(q, stats[0]!));
}

/** Logistic regression on quadratic features (x, y, x², y², xy): a stand-in for a polynomial kernel. */
function fitQuadLogistic(pts: LPt[]) {
  const feats = (p: Pt) => {
    const a = p.x - 0.5;
    const b = p.y - 0.5;
    return [1, a, b, a * a * 4, b * b * 4, a * b * 4];
  };
  const w = new Array(6).fill(0) as number[];
  for (let it = 0; it < 600; it++) {
    const g = new Array(6).fill(0) as number[];
    for (const p of pts) {
      const f = feats(p);
      const e = sigmoid(f.reduce((s, v, i) => s + v * w[i]!, 0)) - p.label;
      f.forEach((v, i) => (g[i] = g[i]! + e * v));
    }
    w.forEach((_, i) => (w[i] = w[i]! - (3 * g[i]!) / pts.length - 0.0005 * w[i]!));
  }
  return (q: Pt) => sigmoid(feats(q).reduce((s, v, i) => s + v * w[i]!, 0));
}

const MODELS = [
  { id: "logistic", name: "Logistic regression", fit: (d: LPt[]) => fitLogistic(d).predict },
  { id: "nb", name: "Gaussian Naive Bayes", fit: fitGaussianNB },
  { id: "quad", name: "Quadratic logistic (kernel-like)", fit: fitQuadLogistic },
  { id: "knn", name: "kNN (k = 15)", fit: (d: LPt[]) => (q: Pt) => knnProba(d, q, 15) },
  {
    id: "tree",
    name: "Decision tree (depth 5)",
    fit: (d: LPt[]) => {
      const t = growTree(d, { maxDepth: 5 });
      return (q: Pt) => treeProba(t, q);
    },
  },
  {
    id: "forest",
    name: "Random forest (40 trees)",
    fit: (d: LPt[]) => fitForest(d, 40, { seed: 3 }).predict,
  },
] as const;

export default function DecisionBoundaryGallery({ spec }: SceneProps) {
  const [dataset, setDataset] = useState<DatasetId>("moons");
  const [n, setN] = useState(160);
  const [noise, setNoise] = useState(0.2);

  const { train, test } = useMemo(
    () => ({ train: makeData(dataset, n, 17, noise), test: makeData(dataset, 300, 4242, noise) }),
    [dataset, n, noise],
  );
  const fitted = useMemo(
    () =>
      MODELS.map((m) => {
        const predict = m.fit(train);
        return { ...m, predict, acc: trainAccuracy(predict, test) };
      }),
    [train, test],
  );
  const bestAcc = Math.max(...fitted.map((f) => f.acc));

  return (
    <SceneShell
      spec={spec}
      controls={
        <>
          <Segmented
            label="Dataset"
            value={dataset}
            onChange={setDataset}
            options={[
              { value: "linear", label: "Linear" },
              { value: "moons", label: "Moons" },
              { value: "rings", label: "Rings" },
              { value: "xor", label: "XOR" },
            ]}
          />
          <Slider label="Training points" value={n} min={20} max={300} step={20} onChange={setN} />
          <Slider
            label="Noise"
            value={noise}
            min={0}
            max={1}
            step={0.05}
            onChange={setNoise}
            format={(v) => v.toFixed(2)}
          />
          <p className="text-ink-muted m-0 text-xs">
            Accuracy is measured on 300 fresh test points. The best panel is marked with ★.
          </p>
        </>
      }
    >
      <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
        {fitted.map((m) => (
          <div key={m.id} className="border-line bg-surface-1 rounded-md border">
            <div className="flex items-baseline justify-between gap-2 px-2 pt-1.5 text-xs">
              <span className="text-ink truncate">{m.name}</span>
              <span className="text-ink-secondary shrink-0 font-mono tabular-nums">
                {m.acc === bestAcc ? "★ " : ""}
                {(m.acc * 100).toFixed(0)}%
              </span>
            </div>
            <Plot2D
              width={260}
              height={220}
              ticks={2}
              ariaLabel={`${m.name} decision regions, test accuracy ${(m.acc * 100).toFixed(0)} percent`}
            >
              <Regions proba={m.predict} res={26} />
              <LabeledPoints points={train} r={2.6} />
            </Plot2D>
          </div>
        ))}
      </div>
      <ClassLegend />
    </SceneShell>
  );
}
