"use client";
import { defineScene, num, flag, pick, random, range, mean, round, clamp } from "../kit";

const next = random(8);
const DATA = range(80).map(() => {
  const x = next() * 10;
  const y = clamp(2 + 0.6 * x + (next() - 0.5) * 4, 0, 10);
  return { x, y, u: next() };
});

export default defineScene({
  controls: [
    pick("kind", "Mechanism", ["at random (MCAR)", "depends on x (MAR)", "depends on y (MNAR)"]),
    num("share", "Share missing", 0, 0.7, 0.3, 0.1, (v) => `${Math.round(v * 100)}%`),
    flag("truth", "Show true values"),
  ],
  view: ({ n, on, s }) => {
    const k = Math.round(n("share") * DATA.length);
    const kind = s("kind");
    const key = (d: (typeof DATA)[number]) =>
      kind.includes("MCAR") ? d.u : (kind.includes("MAR") ? d.x : d.y) / 10 + d.u * 0.35;
    const gone = new Set([...DATA].sort((a, b) => key(b) - key(a)).slice(0, k));
    const seen = DATA.filter((d) => !gone.has(d));
    const full = mean(DATA.map((d) => d.y));
    const observed = mean(seen.map((d) => d.y));
    return {
      panels: [
        {
          kind: "scatter",
          x: "x (always recorded)",
          y: "y (sometimes missing)",
          domain: [0, 10, 0, 10],
          dots: [
            ...seen.map((d) => ({ x: d.x, y: d.y, tone: "a" as const })),
            ...(on("truth")
              ? [...gone].map((d) => ({ x: d.x, y: d.y, tone: "bad" as const, shape: "cross" as const }))
              : []),
          ],
          segments: [
            { from: [0, observed], to: [10, observed], tone: "a" },
            ...(on("truth")
              ? [
                  {
                    from: [0, full] as [number, number],
                    to: [10, full] as [number, number],
                    tone: "bad" as const,
                    dashed: true,
                  },
                ]
              : []),
          ],
        },
      ],
      stats: [
        ["Mean of observed y", round(observed, 2)],
        ["True mean of y", on("truth") ? round(full, 2) : "unknown in practice"],
        ["Values missing", k],
      ],
      note:
        k === 0
          ? "With nothing missing the observed mean is the true mean."
          : kind.includes("MCAR")
            ? "Values vanish by chance: the remainder is smaller but not systematically different."
            : kind.includes("MAR")
              ? "Missingness follows x, which is recorded, so a model using x can correct the bias."
              : "Missingness follows the missing value itself, which the observed data cannot reveal.",
    };
  },
});
