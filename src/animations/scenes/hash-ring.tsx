"use client";
import { defineScene, num, flag, range } from "../kit";

const hash = (s: string) => {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  h = Math.imul(h ^ (h >>> 15), 2246822519);
  return (h >>> 0) / 4294967296;
};
const KEYS = range(60).map((i) => hash(`key-${i}`));

export default defineScene({
  controls: [
    num("nodes", "Nodes before adding one", 2, 6, 3),
    flag("virtual", "Virtual nodes (20 per node)"),
    flag("modulo", "Compare with modulo hashing"),
  ],
  view: ({ n, on }) => {
    const before = n("nodes");
    const per = on("virtual") ? 20 : 1;
    const ring = (count: number) =>
      range(count)
        .flatMap((node) => range(per).map((v) => ({ node, at: hash(`node-${node}-${v}`) })))
        .sort((a, b) => a.at - b.at);
    const owner = (points: ReturnType<typeof ring>, k: number) =>
      (points.find((p) => p.at >= k) ?? points[0]!).node;
    const [a, b] = [ring(before), ring(before + 1)];
    const moved = KEYS.filter((k) => owner(a, k) !== owner(b, k)).length;
    const mod = KEYS.filter((_, i) => i % before !== i % (before + 1)).length;
    const load = range(before + 1).map((node) => KEYS.filter((k) => owner(b, k) === node).length);
    const point = (t: number, r: number): [number, number] => [
      Math.cos(2 * Math.PI * t) * r,
      Math.sin(2 * Math.PI * t) * r,
    ];
    const tones = ["a", "b", "c", "d", "e", "good", "bad"] as const;
    return {
      panels: [
        {
          kind: "scatter",
          title:
            "Keys on the ring, coloured by owner after adding the last node (squares are node positions)",
          x: "",
          y: "",
          domain: [-2, 2, -1.4, 1.4],
          dots: [
            ...KEYS.map((k) => ({ x: point(k, 1)[0], y: point(k, 1)[1], tone: tones[owner(b, k)] })),
            ...(per === 1
              ? b.map((p) => ({
                  x: point(p.at, 1.2)[0],
                  y: point(p.at, 1.2)[1],
                  tone: tones[p.node],
                  shape: "square" as const,
                  label: `n${p.node + 1}`,
                }))
              : []),
          ],
        },
        {
          kind: "bars",
          title: "Keys per node",
          items: load.map((v, i) => ({
            label: `node ${i + 1}${i === before ? " (new)" : ""}`,
            value: v,
            tone: i === before ? "b" : "a",
          })),
        },
      ],
      stats: [
        ["Keys moved on the ring", `${moved} of 60`],
        ["Keys moved with modulo", on("modulo") ? `${mod} of 60` : "not shown"],
        ["Busiest to quietest", `${Math.max(...load)} / ${Math.min(...load)}`],
      ],
      note: on("modulo")
        ? "Modulo placement reshuffles most keys; the ring moves only those the new node takes over."
        : per > 1
          ? "Many positions per node even out the load."
          : "With one position per node, arcs differ in size, so the load is uneven.",
    };
  },
});
