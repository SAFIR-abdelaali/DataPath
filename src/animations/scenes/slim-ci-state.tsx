"use client";
import { defineScene, flag, pick } from "../kit";

const MODELS = [
  { id: "stg_orders", after: [] as string[], min: 4, x: 0, y: 0 },
  { id: "stg_users", after: [], min: 3, x: 0, y: 1 },
  { id: "int_orders", after: ["stg_orders"], min: 20, x: 1, y: 0 },
  { id: "fct_sales", after: ["int_orders"], min: 30, x: 2, y: 0 },
  { id: "dim_users", after: ["stg_users"], min: 8, x: 1, y: 1 },
  { id: "fct_cohorts", after: ["dim_users", "int_orders"], min: 40, x: 3, y: 0.5 },
];

export default defineScene({
  controls: [
    pick("changed", "Modified model", ["int_orders", "dim_users", "fct_sales"]),
    pick("mode", "Check", ["slim", "full"]),
    flag("defer", "Defer to production", true),
  ],
  view: ({ on, s }) => {
    const changed = s("changed");
    const full = s("mode") === "full";
    const selected = new Set([changed]);
    for (const m of MODELS) if (m.after.some((a) => selected.has(a))) selected.add(m.id);
    const parents = new Set(
      MODELS.filter((m) => selected.has(m.id))
        .flatMap((m) => m.after)
        .filter((a) => !selected.has(a)),
    );
    // without defer the missing parents (and theirs) have to be built too
    const extra = new Set<string>();
    if (!full && !on("defer"))
      for (const m of [...MODELS].reverse())
        if (parents.has(m.id) || extra.has(m.id)) {
          extra.add(m.id);
          m.after.forEach((a) => {
            if (!selected.has(a)) extra.add(a);
          });
        }
    const state = (id: string) =>
      full
        ? "built"
        : selected.has(id)
          ? "built"
          : extra.has(id)
            ? "built (parent)"
            : parents.has(id)
              ? "read from production"
              : "skipped";
    const time = MODELS.filter((m) => state(m.id).startsWith("built")).reduce((a, m) => a + m.min, 0);
    return {
      panels: [
        {
          kind: "flow",
          nodes: MODELS.map((m) => ({
            id: m.id,
            label: m.id,
            sub: m.id === changed ? "modified" : state(m.id),
            x: m.x,
            y: m.y,
            tone:
              m.id === changed
                ? ("b" as const)
                : state(m.id).startsWith("built")
                  ? ("a" as const)
                  : state(m.id) === "skipped"
                    ? ("muted" as const)
                    : ("d" as const),
          })),
          edges: MODELS.flatMap((m) => m.after.map((a) => ({ from: a, to: m.id }))),
        },
      ],
      stats: [
        ["Models built", MODELS.filter((m) => state(m.id).startsWith("built")).length],
        ["Check time", `${time} min`],
        ["Full build time", `${MODELS.reduce((a, m) => a + m.min, 0)} min`],
      ],
      note: full
        ? "A full check builds everything, whatever changed."
        : on("defer")
          ? "Only the change and what depends on it are built; unchanged parents come from production."
          : "Without defer the unchanged parents must be built as well.",
    };
  },
});
