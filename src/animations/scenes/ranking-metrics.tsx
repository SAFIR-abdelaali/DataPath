"use client";
import { defineScene, num, pick, range, round } from "../kit";

const GRADES = [0, 1, 3, 0, 2, 0];
const SWAPS: Record<string, [number, number] | null> = {
  none: null,
  "1 and 3": [0, 2],
  "2 and 5": [1, 4],
  "3 and 6": [2, 5],
};
const dcg = (g: number[], k: number) =>
  g.slice(0, k).reduce((a, v, i) => a + (2 ** v - 1) / Math.log2(i + 2), 0);

export default defineScene({
  controls: [
    pick("swap", "Swap results", Object.keys(SWAPS)),
    pick("metric", "Metric", ["NDCG", "reciprocal rank"]),
    num("k", "Cut-off", 1, 6, 5),
  ],
  view: ({ n, s }) => {
    const order = [...GRADES];
    const swap = SWAPS[s("swap")];
    if (swap) [order[swap[0]], order[swap[1]]] = [order[swap[1]]!, order[swap[0]]!];
    const k = n("k");
    const ideal = [...GRADES].sort((a, b) => b - a);
    const ndcg = (g: number[]) => dcg(g, k) / dcg(ideal, k);
    const rr = (g: number[]) => {
      const i = g.slice(0, k).findIndex((v) => v > 0);
      return i < 0 ? 0 : 1 / (i + 1);
    };
    const f = s("metric") === "NDCG" ? ndcg : rr;
    return {
      panels: [
        {
          kind: "table",
          head: ["position", "relevance grade", "gain", "discount", "contribution"],
          rows: range(6).map((i) => {
            const gain = 2 ** order[i]! - 1;
            const disc = 1 / Math.log2(i + 2);
            return {
              cells: [
                i + 1,
                order[i]!,
                gain,
                round(disc, 3),
                i < k ? round(gain * disc, 3) : "beyond cut-off",
              ],
              tone: i < k ? (order[i]! > 0 ? ("a" as const) : undefined) : ("muted" as const),
            };
          }),
        },
      ],
      stats: [
        [s("metric"), round(f(order), 3)],
        ["Before swapping", round(f(GRADES), 3)],
        ["Ideal order", round(f(ideal), 3)],
      ],
      note:
        s("metric") === "NDCG"
          ? "Each result's gain is discounted by position and divided by the best achievable total."
          : "Reciprocal rank looks only at the position of the first relevant result.",
    };
  },
});
