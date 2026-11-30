"use client";
import { useState } from "react";
import { SceneShell, ScrollCanvas, Segmented, ActionButton, type SceneProps } from "../runtime/scene-shell";
import { FlowGraph, type GEdge, type GNode } from "../engines/graph";

const NODES: Omit<GNode, "kind">[] = [
  { id: "bern", label: "Bernoulli\none yes/no trial", col: 1, row: 0 },
  { id: "unif", label: "Uniform\nflat on an interval", col: 3, row: 0 },
  { id: "geom", label: "Geometric\ntrials to first yes", col: 0, row: 1 },
  { id: "binom", label: "Binomial\nyeses in n trials", col: 1, row: 1 },
  { id: "beta", label: "Beta\nan unknown share", col: 3, row: 1 },
  { id: "expo", label: "Exponential\nwait for an event", col: 0, row: 2 },
  { id: "pois", label: "Poisson\nevents per window", col: 1, row: 2 },
  { id: "norm", label: "Normal\nsums and averages", col: 2, row: 2 },
  { id: "gamma", label: "Gamma\nsum of waits", col: 0, row: 3 },
  { id: "chi", label: "Chi-square\nsum of squares", col: 1, row: 4 },
  { id: "t", label: "Student's t\nnormal, spread unknown", col: 2, row: 3 },
];
// every edge runs downwards so that the drawing stays readable
const EDGES: GEdge[] = [
  { from: "bern", to: "binom" },
  { from: "bern", to: "geom" },
  { from: "unif", to: "beta" },
  { from: "binom", to: "pois" },
  { from: "binom", to: "norm" },
  { from: "geom", to: "expo" },
  { from: "expo", to: "gamma" },
  { from: "gamma", to: "chi" },
  { from: "norm", to: "chi" },
  { from: "norm", to: "t" },
];
const RELATIONS = {
  sum: {
    label: "Sum trials",
    nodes: ["bern", "binom"],
    text: "Add n independent Bernoulli trials with the same p: the total is Binomial(n, p), so its mean is np and its variance np(1 − p).",
  },
  wait: {
    label: "Wait",
    nodes: ["bern", "geom", "expo"],
    text: "Count Bernoulli trials until the first success: geometric. Let the trials become instants in continuous time: exponential. Both are memoryless.",
  },
  rare: {
    label: "Rare events",
    nodes: ["binom", "pois"],
    text: "Many trials with a small success chance, np held at μ: the binomial approaches Poisson(μ).",
  },
  clt: {
    label: "Large n",
    nodes: ["binom", "norm"],
    text: "As n grows with p fixed, a standardized binomial approaches the normal (central limit theorem).",
  },
  gaps: {
    label: "Add waits",
    nodes: ["expo", "gamma", "pois"],
    text: "A sum of k independent exponential waits is gamma with shape k. The count of such events in a fixed window is Poisson.",
  },
  squares: {
    label: "Squares",
    nodes: ["norm", "chi", "gamma"],
    text: "Squares of k independent standard normals sum to chi-square with k degrees of freedom, which is gamma with shape k/2 and scale 2.",
  },
  ratio: {
    label: "Unknown spread",
    nodes: ["norm", "t"],
    text: "A standard normal divided by the root of an independent chi-square over its degrees of freedom is Student's t, which approaches the normal as they grow.",
  },
  share: {
    label: "Shares",
    nodes: ["unif", "beta"],
    text: "Beta(1, 1) is the uniform distribution on 0 to 1. Other shapes concentrate belief about a proportion.",
  },
} as const;
type Id = keyof typeof RELATIONS;
const ids = Object.keys(RELATIONS) as Id[];

export default function DistributionFamilyMap({ spec }: SceneProps) {
  const [id, setId] = useState<Id>("sum");
  const r = RELATIONS[id];
  const active = new Set<string>(r.nodes);

  return (
    <SceneShell
      spec={spec}
      onReset={() => setId("sum")}
      controls={
        <>
          <ActionButton primary onClick={() => setId(ids[(ids.indexOf(id) + 1) % ids.length]!)}>
            Next relationship
          </ActionButton>
          <Segmented
            label="Relationship"
            value={id}
            onChange={setId}
            options={ids.map((k) => ({ value: k, label: RELATIONS[k].label }))}
          />
        </>
      }
    >
      <ScrollCanvas label="Map of distribution relationships">
        <FlowGraph
          nodes={NODES.map((n) => ({ ...n, kind: "result" as const }))}
          edges={EDGES}
          active={active}
          colW={150}
          nodeW={138}
          rowH={96}
          nodeH={46}
          ariaLabel={`Distribution family map. Highlighted: ${r.text}`}
        />
      </ScrollCanvas>
      <p className="text-ink m-0 px-2 pt-2 text-sm" role="status">
        {r.text}
      </p>
    </SceneShell>
  );
}
