"use client";
import { useState } from "react";
import { SceneShell, Segmented, Stat, ScrollCanvas, type SceneProps } from "../runtime/scene-shell";
import { FlowGraph, type GEdge, type GNode } from "../engines/graph";

type Acts = "yes" | "no";
type Target = "all" | "few" | "none";
type Shape = "number" | "class" | "order";
type Goal = "groups" | "axes" | "odd" | "pretrain";

interface State {
  acts: Acts;
  target: Target;
  shape: Shape;
  goal: Goal;
}

const EXAMPLES: Record<string, { label: string; state: State }> = {
  delivery: {
    label: "Delivery time",
    state: { acts: "no", target: "all", shape: "number", goal: "groups" },
  },
  fraud: { label: "Fraud check", state: { acts: "no", target: "all", shape: "class", goal: "groups" } },
  feed: { label: "News feed", state: { acts: "no", target: "all", shape: "order", goal: "groups" } },
  segments: { label: "Segments", state: { acts: "no", target: "none", shape: "class", goal: "groups" } },
  stock: { label: "Restocking", state: { acts: "yes", target: "none", shape: "class", goal: "groups" } },
};

const LEAF: Record<string, { name: string; example: string; metric: string }> = {
  rl: {
    name: "Reinforcement learning",
    example: "Order stock each day; today's order changes tomorrow",
    metric: "Cumulative reward",
  },
  number: { name: "Regression", example: "Minutes until delivery", metric: "MAE, RMSE" },
  class: { name: "Classification", example: "Is this payment fraud?", metric: "Precision, recall, log loss" },
  order: { name: "Ranking", example: "Order of articles on a home page", metric: "NDCG, MRR" },
  semi: {
    name: "Semi-supervised",
    example: "500 labeled tickets and 100,000 unlabeled",
    metric: "Held-out labeled score",
  },
  groups: { name: "Clustering", example: "Types of customers", metric: "Stability, silhouette, usefulness" },
  axes: {
    name: "Dimensionality reduction",
    example: "200 sensor readings as 5 factors",
    metric: "Variance kept, downstream score",
  },
  odd: { name: "Anomaly detection", example: "Unusual logins", metric: "Precision among top alerts" },
  pretrain: {
    name: "Self-supervised pretraining",
    example: "Predict hidden words, then fine-tune",
    metric: "Score on the downstream task",
  },
};

function build(s: State) {
  const nodes: GNode[] = [];
  const edges: GEdge[] = [];
  const active = new Set<string>();
  const row = (r: number, items: [string, string][], chosen: string, from?: string) => {
    const off = (4 - items.length) / 2;
    items.forEach(([id, label], c) => {
      nodes.push({ id, label, col: off + c, row: r, kind: LEAF[id] ? "result" : "answer" });
      if (id === chosen) active.add(id);
      if (from) edges.push({ from, to: id });
    });
    return chosen;
  };
  const q1 = s.acts === "yes" ? "act:yes" : "act:no";
  row(
    0,
    [
      ["act:yes", "Actions change\nwhat comes next"],
      ["act:no", "Actions do not\nchange the data"],
    ],
    q1,
  );
  if (s.acts === "yes") {
    row(1, [["rl", "Reinforcement\nlearning"]], "rl", q1);
    return { nodes, edges, active, leaf: "rl" };
  }
  const q2 = `t:${s.target}`;
  row(
    1,
    [
      ["t:all", "Targets for\npast examples"],
      ["t:few", "Only a few\ntargets"],
      ["t:none", "No targets"],
    ],
    q2,
    q1,
  );
  if (s.target === "few") {
    row(2, [["semi", "Semi-supervised"]], "semi", q2);
    return { nodes, edges, active, leaf: "semi" };
  }
  if (s.target === "all") {
    row(
      2,
      [
        ["number", "Regression"],
        ["class", "Classification"],
        ["order", "Ranking"],
      ],
      s.shape,
      q2,
    );
    return { nodes, edges, active, leaf: s.shape };
  }
  row(
    2,
    [
      ["groups", "Clustering"],
      ["axes", "Dimensionality\nreduction"],
      ["odd", "Anomaly\ndetection"],
      ["pretrain", "Self-supervised\npretraining"],
    ],
    s.goal,
    q2,
  );
  return { nodes, edges, active, leaf: s.goal };
}

export default function ParadigmMap({ spec }: SceneProps) {
  const [s, setS] = useState<State>(EXAMPLES.fraud!.state);
  const [example, setExample] = useState("fraud");
  const set = (patch: Partial<State>) => {
    setS((v) => ({ ...v, ...patch }));
    setExample("");
  };
  const g = build(s);
  const leaf = LEAF[g.leaf]!;

  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setS(EXAMPLES.fraud!.state);
        setExample("fraud");
      }}
      controls={
        <>
          <Segmented
            label="Example problem"
            value={example}
            onChange={(v) => {
              setExample(v);
              setS(EXAMPLES[v]!.state);
            }}
            options={Object.entries(EXAMPLES).map(([value, e]) => ({ value, label: e.label }))}
          />
          <Segmented
            label="Do actions change future data?"
            value={s.acts}
            onChange={(acts) => set({ acts })}
            options={[
              { value: "no", label: "No" },
              { value: "yes", label: "Yes" },
            ]}
          />
          {s.acts === "no" && (
            <Segmented
              label="Targets available"
              value={s.target}
              onChange={(target) => set({ target })}
              options={[
                { value: "all", label: "Yes" },
                { value: "few", label: "A few" },
                { value: "none", label: "None" },
              ]}
            />
          )}
          {s.acts === "no" && s.target === "all" && (
            <Segmented
              label="Shape of the answer"
              value={s.shape}
              onChange={(shape) => set({ shape })}
              options={[
                { value: "number", label: "Number" },
                { value: "class", label: "Category" },
                { value: "order", label: "Order" },
              ]}
            />
          )}
          {s.acts === "no" && s.target === "none" && (
            <Segmented
              label="What you want"
              value={s.goal}
              onChange={(goal) => set({ goal })}
              options={[
                { value: "groups", label: "Groups" },
                { value: "axes", label: "Fewer features" },
                { value: "odd", label: "Odd cases" },
                { value: "pretrain", label: "A representation" },
              ]}
            />
          )}
        </>
      }
      readout={
        <>
          <Stat label="Framing" value={leaf.name} />
        </>
      }
    >
      <ScrollCanvas label="Decision map of learning paradigms">
        <FlowGraph
          nodes={g.nodes}
          edges={g.edges}
          active={g.active}
          colW={145}
          nodeW={136}
          rowH={78}
          ariaLabel={`Decision path ending in ${leaf.name}`}
        />
      </ScrollCanvas>
      <div className="border-line bg-surface-1 m-2 rounded-md border p-3" aria-live="polite">
        <p className="text-ink m-0 text-sm font-semibold">{leaf.name}</p>
        <p className="text-ink-secondary m-0 text-xs">Example: {leaf.example}.</p>
        <p className="text-ink-secondary m-0 text-xs">Typical measure: {leaf.metric}.</p>
      </div>
    </SceneShell>
  );
}
