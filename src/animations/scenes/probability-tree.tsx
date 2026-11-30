"use client";
import { useState } from "react";
import {
  SceneShell,
  ScrollCanvas,
  Slider,
  Segmented,
  Toggle,
  Stat,
  type SceneProps,
} from "../runtime/scene-shell";
import { FlowGraph, type GEdge, type GNode } from "../engines/graph";
import { twoDraws, type Draw } from "../lib/math";

type Event = "both" | "one" | "atleast";
const EVENTS: Record<Event, { label: string; reds: number[] }> = {
  both: { label: "Both red", reds: [2] },
  one: { label: "Exactly one red", reds: [1] },
  atleast: { label: "At least one red", reds: [1, 2] },
};
const NAME: Record<Draw, string> = { R: "Red", B: "Blue" };

export default function ProbabilityTree({ spec }: SceneProps) {
  const [red, setRed] = useState(3);
  const [blue, setBlue] = useState(2);
  const [replace, setReplace] = useState(false);
  const [event, setEvent] = useState<Event>("one");
  const paths = twoDraws(red, blue, replace);
  const inEvent = paths.filter((p) => EVENTS[event].reds.includes(Number(p.a === "R") + Number(p.b === "R")));
  const total = inEvent.reduce((s, p) => s + p.p, 0);
  const total1 = red + blue;
  const fraction = (a: Draw, b?: Draw) => {
    const count = (c: Draw) => (c === "R" ? red : blue);
    if (!b) return `${count(a)}/${total1}`;
    if (replace) return `${count(b)}/${total1}`;
    return `${Math.max(0, count(b) - Number(a === b))}/${total1 - 1}`;
  };

  const first: Draw[] = ["R", "B"];
  const nodes: GNode[] = [
    { id: "bag", label: `Bag\n${red} red, ${blue} blue`, col: 1.5, row: 0 },
    ...first.map((a, i): GNode => ({
      id: a,
      label: `1st: ${NAME[a]}\n${fraction(a)}`,
      col: 0.5 + 2 * i,
      row: 1,
    })),
    ...paths.map((p, i): GNode => ({
      id: p.a + p.b,
      label: `${NAME[p.a]}, then ${fraction(p.a, p.b)}\n${NAME[p.b]}: ${p.p.toFixed(3)}`,
      col: i,
      row: 2,
      kind: "result",
    })),
  ];
  const edges: GEdge[] = [
    ...first.map((a) => ({ from: "bag", to: a })),
    ...paths.map((p) => ({ from: p.a, to: p.a + p.b })),
  ];
  const active = new Set<string>(["bag"]);
  inEvent.forEach((p) => {
    active.add(p.a);
    active.add(p.a + p.b);
  });

  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setRed(3);
        setBlue(2);
        setReplace(false);
        setEvent("one");
      }}
      controls={
        <>
          <Segmented
            label="Event"
            value={event}
            onChange={setEvent}
            options={(Object.keys(EVENTS) as Event[]).map((k) => ({ value: k, label: EVENTS[k].label }))}
          />
          <Slider label="Red balls" value={red} min={1} max={8} onChange={setRed} />
          <Slider label="Blue balls" value={blue} min={1} max={8} onChange={setBlue} />
          <Toggle label="Put the first ball back" checked={replace} onChange={setReplace} />
        </>
      }
      readout={
        <>
          <Stat label="Paths in the event" value={inEvent.map((p) => p.a + p.b).join(" + ")} />
          <Stat label="Sum" value={inEvent.map((p) => p.p.toFixed(3)).join(" + ")} />
          <Stat label={`P(${EVENTS[event].label.toLowerCase()})`} value={total.toFixed(3)} />
        </>
      }
    >
      <ScrollCanvas label="Probability tree">
        <FlowGraph
          nodes={nodes}
          edges={edges}
          active={active}
          colW={140}
          nodeW={128}
          rowH={96}
          nodeH={46}
          ariaLabel={`Two-stage tree. The paths for ${EVENTS[event].label.toLowerCase()} are highlighted and total ${total.toFixed(3)}.`}
        />
      </ScrollCanvas>
      <p className="text-ink-secondary m-0 px-2 pt-1 text-xs">
        Highlighted paths belong to the event. Multiply along a path; add across paths.
      </p>
    </SceneShell>
  );
}
