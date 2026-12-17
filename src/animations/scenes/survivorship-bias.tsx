"use client";
import { defineScene, num, flag, random, range } from "../kit";

const AREAS = ["engine", "cockpit", "fuselage", "wings"];

export default defineScene({
  controls: [
    num("lethal", "Lethality of engine and cockpit hits", 0, 1, 0.7, 0.1, (v) => `${Math.round(v * 100)}%`),
    flag("lost", "Show the planes that did not return"),
    num("sample", "Sample", 1, 10, 1),
  ],
  view: ({ n, on }) => {
    const next = random(n("sample") * 101);
    const planes = range(400).map(() => {
      const area = Math.floor(next() * 4);
      const risk = area < 2 ? n("lethal") : 0.05;
      return { area, back: next() >= risk };
    });
    const count = (list: typeof planes, a: number) => list.filter((p) => p.area === a).length;
    const back = planes.filter((p) => p.back);
    const lost = planes.filter((p) => !p.back);
    return {
      panels: [
        {
          kind: "bars",
          title: "Hits seen on returning planes",
          max: 140,
          items: AREAS.map((a, i) => ({ label: a, value: count(back, i), tone: "a" })),
        },
        ...(on("lost")
          ? [
              {
                kind: "bars" as const,
                title: "Hits on planes that were lost",
                max: 140,
                items: AREAS.map((a, i) => ({ label: a, value: count(lost, i), tone: "bad" as const })),
              },
            ]
          : []),
      ],
      stats: [
        ["Planes returned", `${back.length} of ${planes.length}`],
        ["Engine hits among returned", count(back, 0)],
        ["Engine hits overall", count(planes, 0)],
      ],
      note:
        n("lethal") === 0
          ? "If no area is more dangerous, survivors show hits evenly, like all planes."
          : on("lost")
            ? "The missing hits are on the planes that never came back: protect those areas."
            : "Few hits on engines among survivors does not mean engines are rarely hit.",
    };
  },
});
