"use client";
import { defineScene, flag, pick } from "../kit";

const FAULTS: Record<string, { check: string; earliest: number }> = {
  "missing rows": { check: "row count against the source", earliest: 1 },
  "invalid value": { check: "allowed range", earliest: 0 },
  duplicate: { check: "unique key", earliest: 1 },
  "stale data": { check: "freshness", earliest: 1 },
  "wrong but valid": { check: "comparison with a trusted reference", earliest: 3 },
};
const PLACES = ["source entry", "ingestion", "transformation", "before publication"];

export default defineScene({
  controls: [
    pick("fault", "Fault injected", Object.keys(FAULTS)),
    pick(
      "check",
      "Check enabled",
      ["row count against the source", "allowed range", "unique key", "freshness"],
      "allowed range",
    ),
    pick("where", "Where it runs", PLACES, "ingestion"),
    flag("ref", "Also compare with a trusted reference"),
  ],
  view: ({ on, s }) => {
    const fault = FAULTS[s("fault")]!;
    const where = PLACES.indexOf(s("where"));
    const matches = s("check") === fault.check || (on("ref") && s("fault") === "wrong but valid");
    const caught = matches && where >= fault.earliest;
    return {
      panels: [
        {
          kind: "flow",
          nodes: [...PLACES, "report"].map((p, i) => ({
            id: p,
            label: p === "before publication" ? "pre-publish" : p,
            sub:
              i === where
                ? "check here"
                : caught && i > where
                  ? "protected"
                  : !caught && i === 4
                    ? "fault arrives"
                    : "",
            x: i,
            y: 0,
            tone: i === where ? (caught ? "good" : "b") : !caught && i === 4 ? "bad" : "a",
          })),
          edges: [...PLACES.slice(1), "report"].map((p, i) => ({ from: PLACES[i]!, to: p })),
        },
      ],
      stats: [
        ["Needed check", fault.check],
        ["Caught", caught ? "yes" : "no"],
        ["Reaches the report", caught ? "no" : "yes"],
      ],
      note: caught
        ? "The matching check at this point stops the fault."
        : !matches
          ? "This check looks for a different kind of fault, so it passes happily."
          : "The check is right but runs too early: the fault cannot be seen yet at this point.",
    };
  },
});
