"use client";
import { defineScene, num, round } from "../kit";

type Box = { x: number; y: number; w: number; h: number };
const TRUE: Box = { x: 3, y: 3, w: 4, h: 4 };
const iou = (a: Box, b: Box) => {
  const w = Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x));
  const h = Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
  const inter = w * h;
  return inter / (a.w * a.h + b.w * b.h - inter);
};
const edges = (b: Box, tone: "a" | "b" | "c" | "muted", dashed = false) => {
  const p: [number, number][] = [
    [b.x, b.y],
    [b.x + b.w, b.y],
    [b.x + b.w, b.y + b.h],
    [b.x, b.y + b.h],
  ];
  return p.map((from, i) => ({ from, to: p[(i + 1) % 4]!, tone, dashed }));
};

export default defineScene({
  controls: [
    num("dx", "Horizontal offset", -3, 3, 1, 0.25),
    num("dy", "Vertical offset", -3, 3, 0.5, 0.25),
    num("thr", "Suppression threshold", 0.1, 0.9, 0.5, 0.05, (v) => v.toFixed(2)),
  ],
  view: ({ n }) => {
    const pred: Box = { ...TRUE, x: TRUE.x + n("dx"), y: TRUE.y + n("dy") };
    const boxes = [
      { name: "A (your box)", score: 0.9, box: pred },
      { name: "B", score: 0.75, box: { x: pred.x + 0.6, y: pred.y + 0.4, w: 4, h: 4 } },
      { name: "C", score: 0.6, box: { x: pred.x + 2.4, y: pred.y - 1.2, w: 3.5, h: 4 } },
    ];
    const kept: typeof boxes = [];
    for (const b of boxes) if (kept.every((k) => iou(k.box, b.box) <= n("thr"))) kept.push(b);
    const score = iou(TRUE, pred);
    return {
      panels: [
        {
          kind: "scatter",
          title: "True box (solid) and predictions (dashed when suppressed)",
          x: "horizontal",
          y: "vertical",
          domain: [-1, 13, -2, 11],
          dots: boxes.map((b) => ({
            x: b.box.x,
            y: b.box.y + b.box.h,
            label: b.name.slice(0, 1),
            tone: kept.includes(b) ? ("b" as const) : ("muted" as const),
          })),
          segments: [
            ...edges(TRUE, "c"),
            ...boxes.flatMap((b) => edges(b.box, kept.includes(b) ? "b" : "muted", !kept.includes(b))),
          ],
        },
        {
          kind: "table",
          head: ["box", "confidence", "overlap with A", "result"],
          rows: boxes.map((b) => ({
            cells: [b.name, b.score, round(iou(pred, b.box), 2), kept.includes(b) ? "kept" : "suppressed"],
            tone: kept.includes(b) ? undefined : ("muted" as const),
          })),
        },
      ],
      stats: [
        ["IoU of A with truth", round(score, 3)],
        ["Match at 0.5", score >= 0.5 ? "yes" : "no"],
        ["Boxes kept", kept.length],
      ],
      note: "Intersection over union is the shared area divided by the combined area; a box overlapping a stronger one beyond the threshold is removed.",
    };
  },
});
