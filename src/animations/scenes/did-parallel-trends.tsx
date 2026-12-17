"use client";
import { defineScene, num, flag, range, round } from "../kit";

export default defineScene({
  controls: [
    num("effect", "True effect", -6, 12, 6),
    num("pre", "Extra pre-trend of the treated group (per period)", -2, 2, 0, 0.5),
    flag("counter", "Show the counterfactual", true),
  ],
  view: ({ n, on }) => {
    const [effect, pre] = [n("effect"), n("pre")];
    const control = (t: number) => 20 + 2 * t;
    const treated = (t: number) => 30 + (2 + pre) * t + (t >= 5 ? effect : 0);
    const avg = (f: (t: number) => number, ts: number[]) => ts.reduce((a, t) => a + f(t), 0) / ts.length;
    const before = [0, 1, 2, 3, 4];
    const after = [5, 6, 7, 8, 9];
    const did = avg(treated, after) - avg(treated, before) - (avg(control, after) - avg(control, before));
    const pts = (f: (t: number) => number) => range(10).map((t) => [t, f(t)] as [number, number]);
    return {
      panels: [
        {
          kind: "lines",
          x: "period",
          y: "outcome",
          marker: { x: 4.5, label: "treatment starts" },
          series: [
            { name: "treated group", pts: pts(treated), tone: "b" },
            { name: "comparison group", pts: pts(control), tone: "a" },
            ...(on("counter")
              ? [
                  {
                    name: "assumed counterfactual",
                    pts: pts((t) => 30 + 2 * t),
                    tone: "muted" as const,
                    dashed: true,
                  },
                ]
              : []),
          ],
        },
      ],
      stats: [
        ["Difference in differences", round(did, 2)],
        ["True effect", effect],
        ["Bias", round(did - effect, 2)],
      ],
      note:
        pre === 0
          ? "With parallel trends, the comparison group's change stands in for what would have happened."
          : "The groups were already drifting apart, so that drift is counted as effect. Compare the lines before treatment.",
    };
  },
});
