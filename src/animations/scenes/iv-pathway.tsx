"use client";
import { defineScene, num, flag, random, range, mean, round } from "../kit";

const next = random(19);
const normal = () => Math.sqrt(-2 * Math.log(next() || 1e-9)) * Math.cos(2 * Math.PI * next());
const UNITS = range(400).map((i) => ({ z: i % 2, u: normal(), e: normal(), v: normal() }));

export default defineScene({
  controls: [
    num("strength", "Instrument strength", 0.1, 2, 1, 0.1, (v) => v.toFixed(1)),
    flag("direct", "Direct effect of instrument on outcome"),
    num("conf", "Hidden confounding", 0, 3, 1.5, 0.5, (v) => v.toFixed(1)),
  ],
  view: ({ n, on }) => {
    const [a, c] = [n("strength"), n("conf")];
    const effect = 2;
    const rows = UNITS.map((p) => {
      const t = a * p.z + c * p.u * 0.7 + p.v * 0.7;
      return { z: p.z, t, y: effect * t + 3 * c * p.u * 0.5 + p.e + (on("direct") ? 1 * p.z : 0) };
    });
    const group = (z: number, k: "t" | "y") => mean(rows.filter((r) => r.z === z).map((r) => r[k]));
    const dt = group(1, "t") - group(0, "t");
    const dy = group(1, "y") - group(0, "y");
    const mt = mean(rows.map((r) => r.t));
    const my = mean(rows.map((r) => r.y));
    const naive =
      rows.reduce((s, r) => s + (r.t - mt) * (r.y - my), 0) / rows.reduce((s, r) => s + (r.t - mt) ** 2, 0);
    const iv = dy / (Math.abs(dt) < 0.02 ? 0.02 : dt);
    return {
      panels: [
        {
          kind: "flow",
          nodes: [
            { id: "z", label: "instrument", sub: "random nudge", x: 0, y: 1, tone: "e" },
            { id: "t", label: "treatment", x: 1, y: 1, tone: "a" },
            { id: "y", label: "outcome", x: 2, y: 1, tone: "c" },
            {
              id: "u",
              label: "hidden cause",
              sub: `strength ${c.toFixed(1)}`,
              x: 1.5,
              y: 0,
              tone: c ? "muted" : "plain",
            },
          ],
          edges: [
            { from: "z", to: "t", label: a.toFixed(1) },
            { from: "t", to: "y", label: "true 2.0" },
            { from: "u", to: "t", dashed: true },
            { from: "u", to: "y", dashed: true },
            ...(on("direct") ? [{ from: "z", to: "y", tone: "bad" as const }] : []),
          ],
        },
        {
          kind: "bars",
          title: "Estimates of the effect",
          max: Math.max(6, Math.abs(iv), Math.abs(naive)),
          items: [
            { label: "true effect", value: effect, text: "2.00", tone: "c" },
            { label: "naive regression", value: naive, text: naive.toFixed(2), tone: "muted" },
            { label: "instrument ratio", value: iv, text: iv.toFixed(2), tone: on("direct") ? "bad" : "a" },
          ],
        },
      ],
      stats: [
        ["Change in treatment", round(dt, 2)],
        ["Change in outcome", round(dy, 2)],
        ["Ratio", round(iv, 2)],
      ],
      note: on("direct")
        ? "The instrument also affects the outcome directly, so the ratio is wrong, and more so when the instrument is weak."
        : a < 0.4
          ? "A weak instrument divides by a small number: the estimate becomes unstable."
          : "The ratio uses only variation caused by the instrument, which the hidden cause cannot touch.",
    };
  },
});
