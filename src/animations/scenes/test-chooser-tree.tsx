"use client";
import { useState } from "react";
import { SceneShell, Segmented, Stat, ScrollCanvas, type SceneProps } from "../runtime/scene-shell";
import { FlowGraph, type GEdge, type GNode } from "../engines/graph";

type Outcome = "numeric" | "ranks" | "binary";
type Groups = "two" | "many";
type Design = "independent" | "paired";
type Size = "large" | "small";

function choose(o: Outcome, g: Groups, d: Design, s: Size): [string, string, string] {
  if (o === "binary") {
    if (d === "paired") return ["McNemar", "Same units measured twice", "Share who changed each way"];
    if (g === "many")
      return ["Chi-square on the table", "Expected counts large enough", "Differences in rates"];
    return s === "small"
      ? ["Fisher's exact", "Fixed margins; small counts", "Risk difference"]
      : ["Two-proportion z", "Independent units, large counts", "Difference in rates"];
  }
  if (o === "ranks") {
    if (g === "many")
      return d === "paired"
        ? ["Friedman", "Repeated measures on ranks", "Rank differences"]
        : ["Kruskal-Wallis", "Independent groups, ranks", "Probability of superiority"];
    return d === "paired"
      ? ["Wilcoxon signed-rank", "Symmetric differences", "Typical difference"]
      : ["Mann-Whitney U", "Independent units", "Probability of superiority"];
  }
  if (g === "many")
    return d === "paired"
      ? ["Repeated-measures ANOVA", "Linked measurements", "Differences in means"]
      : ["ANOVA (Welch if spreads differ)", "Independent groups", "Differences in means"];
  if (d === "paired")
    return [
      "Paired t-test",
      s === "small" ? "Differences roughly normal" : "Independent pairs",
      "Mean difference",
    ];
  return s === "small"
    ? ["Welch's t-test or permutation", "Check skew and outliers", "Difference in means"]
    : ["Welch's t-test", "Independent units", "Difference in means"];
}

export default function TestChooserTree({ spec }: SceneProps) {
  const [o, setO] = useState<Outcome>("numeric");
  const [g, setG] = useState<Groups>("two");
  const [d, setD] = useState<Design>("independent");
  const [s, setS] = useState<Size>("large");
  const [name, assumption, effect] = choose(o, g, d, s);
  const nodes: GNode[] = [];
  const edges: GEdge[] = [];
  const active = new Set<string>();
  const row = (r: number, items: [string, string][], chosen: string, from?: string) => {
    const off = (3 - items.length) / 2;
    items.forEach(([id, label], c) => {
      nodes.push({ id, label, col: off + c, row: r, kind: "answer" });
      if (id === chosen) active.add(id);
      if (from) edges.push({ from, to: id });
    });
    return chosen;
  };
  const a = row(
    0,
    [
      ["numeric", "Numeric"],
      ["ranks", "Ordinal or\nrank-based"],
      ["binary", "Yes/no or\ncategory"],
    ],
    o,
  );
  const b = row(
    1,
    [
      ["two", "Two groups"],
      ["many", "Three or more"],
    ],
    g,
    a,
  );
  const c = row(
    2,
    [
      ["independent", "Independent\nunits"],
      ["paired", "Paired or\nrepeated"],
    ],
    d,
    b,
  );
  nodes.push({
    id: "test",
    label: name.length > 20 ? name.replace(/ (\(|or )/, "\n$1") : name,
    col: 1,
    row: 3,
    kind: "result",
  });
  edges.push({ from: c, to: "test" });
  active.add("test");
  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setO("numeric");
        setG("two");
        setD("independent");
        setS("large");
      }}
      controls={
        <>
          <Segmented
            label="Outcome"
            value={o}
            onChange={setO}
            options={[
              { value: "numeric", label: "Numeric" },
              { value: "ranks", label: "Ranks" },
              { value: "binary", label: "Category" },
            ]}
          />
          <Segmented
            label="Groups"
            value={g}
            onChange={setG}
            options={[
              { value: "two", label: "Two" },
              { value: "many", label: "3+" },
            ]}
          />
          <Segmented
            label="Design"
            value={d}
            onChange={setD}
            options={[
              { value: "independent", label: "Independent" },
              { value: "paired", label: "Paired" },
            ]}
          />
          <Segmented
            label="Samples"
            value={s}
            onChange={setS}
            options={[
              { value: "large", label: "Large" },
              { value: "small", label: "Small" },
            ]}
          />
        </>
      }
      readout={<Stat label="Test" value={name} />}
    >
      <ScrollCanvas label="Test selection path">
        <FlowGraph
          nodes={nodes}
          edges={edges}
          active={active}
          colW={170}
          nodeW={160}
          rowH={72}
          ariaLabel={`Path ending in ${name}`}
        />
      </ScrollCanvas>
      <div className="border-line bg-surface-1 m-2 rounded-md border p-3" aria-live="polite">
        <p className="text-ink m-0 text-sm font-semibold">{name}</p>
        <p className="text-ink-secondary m-0 text-xs">Key assumption: {assumption}</p>
        <p className="text-ink-secondary m-0 text-xs">Report with: {effect}</p>
      </div>
    </SceneShell>
  );
}
