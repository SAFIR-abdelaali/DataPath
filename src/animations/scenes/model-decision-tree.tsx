"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { SceneShell, Segmented, Toggle, type SceneProps } from "../runtime/scene-shell";
import { FlowGraph, type GEdge, type GNode } from "../engines/graph";

type DataKind = "tabular" | "text" | "media" | "series";
type Rows = "small" | "medium" | "large";

type Pick = { name: string; why: string; href?: string };
type Advice = { baseline: Pick; strong: Pick; reason: string };

const M = (slug: string, level: number) => `/data-scientist/level-${level}/${slug}`;

function advise(
  d: DataKind,
  rows: Rows,
  explain: boolean,
  extrapolate: boolean,
  categoricals: boolean,
  labelsFew: boolean,
): Advice {
  if (d === "media")
    return {
      reason: "Images, audio and raw signals need learned features; classical models need hand-made ones.",
      baseline: {
        name: "Pretrained network features + logistic regression",
        why: "Cheap, strong, and shows how much fine-tuning adds.",
      },
      strong: {
        name: "Fine-tuned deep network (CNN or ViT)",
        why: "Learns task-specific features end to end.",
        href: M("dl.transfer-learning", 3),
      },
    };
  if (d === "text")
    return labelsFew
      ? {
          reason: "With few labels, generative models learn faster than discriminative ones.",
          baseline: {
            name: "Multinomial / complement Naive Bayes on TF-IDF",
            why: "Learns from tiny data in one pass.",
            href: M("ml.naive-bayes", 2),
          },
          strong: {
            name: "Linear SVM or logistic regression; transformer later",
            why: "Overtake Naive Bayes as labels grow.",
            href: M("ml.svm", 2),
          },
        }
      : {
          reason: "With plenty of labels, discriminative models and fine-tuned transformers win.",
          baseline: {
            name: "Logistic regression on TF-IDF",
            why: "Fast, calibrated, a hard baseline to beat.",
            href: M("ml.logistic-regression", 1),
          },
          strong: {
            name: "Fine-tuned transformer",
            why: "Captures meaning beyond word counts.",
            href: M("dl.transformers", 3),
          },
        };
  if (d === "series")
    return {
      reason: "Time order matters: validate on later periods and beat a seasonal naive forecast first.",
      baseline: {
        name: "Seasonal naive or exponential smoothing",
        why: "Surprisingly strong and fully transparent.",
      },
      strong: {
        name: "Gradient boosting on lag and calendar features",
        why: "Global models across many series often win.",
        href: M("app.forecasting-models", 3),
      },
    };
  // tabular
  if (extrapolate)
    return {
      reason: "Tree ensembles predict flat beyond the training range; you need an explicit functional form.",
      baseline: {
        name: "Linear model or GLM with a defensible form",
        why: "Extends a stated trend you can check.",
        href: M("ml.linear-regression", 1),
      },
      strong: {
        name: "Hybrid: parametric trend + boosting on residuals",
        why: "Keeps the trend, adds nonlinear detail.",
        href: M("ml.gradient-boosting", 2),
      },
    };
  if (explain)
    return {
      reason: "Per-decision explanations favor glass-box models or strongly constrained ones.",
      baseline: {
        name: "Regularized logistic regression (or a shallow tree)",
        why: "Reason codes straight from the model.",
        href: M("ml.logistic-regression", 1),
      },
      strong: {
        name: "Monotone-constrained shallow boosting + SHAP",
        why: "More accuracy with auditable behavior.",
        href: M("ml.gradient-boosting", 2),
      },
    };
  if (rows === "small")
    return {
      reason: "Under about 1,000 rows, low-variance models and robust defaults matter most.",
      baseline: {
        name: "Regularized logistic / linear regression",
        why: "Stable with little data.",
        href: M("ml.logistic-regression", 1),
      },
      strong: {
        name: "Random forest",
        why: "Strong with almost no tuning; free OOB estimate.",
        href: M("ml.random-forests", 2),
      },
    };
  if (categoricals)
    return {
      reason: "High-cardinality categoricals need leak-free encoding.",
      baseline: {
        name: "Logistic regression + out-of-fold target encoding",
        why: "A fair, leak-free baseline.",
        href: M("ml.logistic-regression", 1),
      },
      strong: {
        name: "CatBoost",
        why: "Ordered target statistics avoid label leakage.",
        href: M("ml.gradient-boosting", 2),
      },
    };
  return rows === "large"
    ? {
        reason: "Millions of rows: training speed matters as much as accuracy.",
        baseline: {
          name: "Logistic / linear regression",
          why: "Scales linearly; sets the bar.",
          href: M("ml.logistic-regression", 1),
        },
        strong: {
          name: "LightGBM with early stopping",
          why: "Histogram, leaf-wise boosting built for big data.",
          href: M("ml.gradient-boosting", 2),
        },
      }
    : {
        reason: "The common case: boosting is the accuracy leader; a forest is the forgiving fallback.",
        baseline: {
          name: "Regularized logistic / linear regression",
          why: "Measures what nonlinearity is worth.",
          href: M("ml.logistic-regression", 1),
        },
        strong: {
          name: "XGBoost or LightGBM with early stopping",
          why: "Captures interactions and thresholds automatically.",
          href: M("ml.gradient-boosting", 2),
        },
      };
}

type Step = { key: string; question: string; options: [string, string][]; chosen: string };

/** One row per decision on the current path: alternatives side by side, the chosen one highlighted. */
function buildGraph(steps: Step[], result: string) {
  const nodes: GNode[] = [];
  const edges: GEdge[] = [];
  const active = new Set<string>();
  const MAXC = 4;
  steps.forEach((st, r) => {
    const off = (MAXC - st.options.length) / 2;
    st.options.forEach(([v, label], c) => {
      const id = `${st.key}:${v}`;
      nodes.push({ id, label, col: off + c, row: r, kind: "answer" });
      if (v === st.chosen) active.add(id);
      if (r > 0) edges.push({ from: `${steps[r - 1]!.key}:${steps[r - 1]!.chosen}`, to: id });
    });
  });
  const last = steps[steps.length - 1]!;
  nodes.push({ id: "result", label: result, col: (MAXC - 1) / 2, row: steps.length, kind: "result" });
  edges.push({ from: `${last.key}:${last.chosen}`, to: "result" });
  active.add("result");
  return { nodes, edges, active };
}

export default function ModelDecisionTree({ spec }: SceneProps) {
  const [data, setData] = useState<DataKind>("tabular");
  const [rows, setRows] = useState<Rows>("medium");
  const [explain, setExplain] = useState(false);
  const [extrap, setExtrap] = useState(false);
  const [cats, setCats] = useState(false);
  const [fewLabels, setFewLabels] = useState(true);
  const [why, setWhy] = useState(false);

  const a = useMemo(
    () => advise(data, rows, explain, extrap, cats, fewLabels),
    [data, rows, explain, extrap, cats, fewLabels],
  );
  const steps: Step[] = [
    {
      key: "data",
      question: "Data",
      options: [
        ["tabular", "Tabular"],
        ["text", "Text"],
        ["media", "Images / audio"],
        ["series", "Time series"],
      ],
      chosen: data,
    },
  ];
  if (data === "tabular") {
    steps.push({
      key: "extrap",
      question: "Extrapolate?",
      options: [
        ["yes", "Must extrapolate"],
        ["no", "Stays in range"],
      ],
      chosen: extrap ? "yes" : "no",
    });
    if (!extrap)
      steps.push({
        key: "explain",
        question: "Explanations?",
        options: [
          ["yes", "Explain each\ndecision"],
          ["no", "Accuracy first"],
        ],
        chosen: explain ? "yes" : "no",
      });
    if (!extrap && !explain)
      steps.push({
        key: "rows",
        question: "Rows",
        options: [
          ["small", "< 1k rows"],
          ["medium", "1k–1M rows"],
          ["large", "> 1M rows"],
        ],
        chosen: rows,
      });
    if (!extrap && !explain && rows !== "small")
      steps.push({
        key: "cats",
        question: "Categoricals",
        options: [
          ["yes", "Many high-card.\ncategoricals"],
          ["no", "Mostly numeric"],
        ],
        chosen: cats ? "yes" : "no",
      });
  }
  if (data === "text")
    steps.push({
      key: "labels",
      question: "Labels",
      options: [
        ["few", "< 1k labels"],
        ["many", "Many labels"],
      ],
      chosen: fewLabels ? "few" : "many",
    });
  // wrap the result onto at most two lines of ~22 characters
  const words = a.strong.name.split(" ");
  const line1: string[] = [];
  while (words.length && [...line1, words[0]].join(" ").length <= 22) line1.push(words.shift()!);
  const rest = words.join(" ");
  const shortName = rest
    ? `${line1.join(" ")}
${rest.length > 24 ? rest.slice(0, 22) + "…" : rest}`
    : line1.join(" ");
  const g = buildGraph(steps, shortName);

  return (
    <SceneShell
      spec={spec}
      controls={
        <>
          <Segmented
            label="Data"
            value={data}
            onChange={setData}
            options={[
              { value: "tabular", label: "Tabular" },
              { value: "text", label: "Text" },
              { value: "media", label: "Media" },
              { value: "series", label: "Series" },
            ]}
          />
          {data === "tabular" && (
            <>
              <Segmented
                label="Rows"
                value={rows}
                onChange={setRows}
                options={[
                  { value: "small", label: "< 1k" },
                  { value: "medium", label: "1k–1M" },
                  { value: "large", label: "> 1M" },
                ]}
              />
              <Toggle label="Must extrapolate beyond training range" checked={extrap} onChange={setExtrap} />
              <Toggle label="Need a reason for every decision" checked={explain} onChange={setExplain} />
              <Toggle label="Many high-cardinality categoricals" checked={cats} onChange={setCats} />
            </>
          )}
          {data === "text" && (
            <Toggle label="Fewer than ~1,000 labeled examples" checked={fewLabels} onChange={setFewLabels} />
          )}
          <Toggle label="Show why" checked={why} onChange={setWhy} />
        </>
      }
    >
      <FlowGraph
        nodes={g.nodes}
        edges={g.edges}
        active={g.active}
        ariaLabel={`Model selection path: ${steps.map((x) => x.chosen).join(", ")}. Baseline ${a.baseline.name}; strong candidate ${a.strong.name}`}
        colW={145}
        nodeW={134}
        rowH={66}
      />
      <div className="grid gap-2 p-2 sm:grid-cols-2">
        {[
          { tag: "Baseline", p: a.baseline },
          { tag: "Strong candidate", p: a.strong },
        ].map(({ tag, p }) => (
          <div key={tag} className="border-line bg-surface-1 rounded-md border p-3">
            <p className="text-ink-muted m-0 font-mono text-[10px] tracking-wide uppercase">{tag}</p>
            <p className="text-ink m-0 mt-0.5 text-sm font-semibold">
              {p.href ? <Link href={p.href}>{p.name}</Link> : p.name}
            </p>
            <p className="text-ink-secondary m-0 text-xs">{p.why}</p>
          </div>
        ))}
      </div>
      {why && <p className="text-ink-secondary m-0 px-2 pb-2 text-sm">{a.reason}</p>}
    </SceneShell>
  );
}
