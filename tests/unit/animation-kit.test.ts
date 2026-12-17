// Walks every kit scene through its control values: nothing may come out broken, and every
// control has to change something.
import { describe, expect, it } from "vitest";
import { sceneLoaders } from "@/animations/registry";
import { initialValues, stateOf, type Control, type SceneConfig, type Values } from "@/animations/kit/model";

const choices = (c: Control): Values[string][] => {
  if (c.type === "flag") return [false, true];
  if (c.type === "pick") return c.options;
  if (c.type === "steps") return c.names.map((_, i) => i);
  const mid = c.min + Math.round((c.max - c.min) / 2 / c.step) * c.step;
  return [...new Set([c.min, mid, c.init, c.max])];
};

/** Every combination, or a repeatable sample when there are too many. */
function states(config: SceneConfig, limit = 600): Values[] {
  let all: Values[] = [{}];
  for (const c of config.controls)
    all = all.flatMap((v) => choices(c).map((choice) => ({ ...v, [c.key]: choice })));
  const stride = Math.max(1, Math.ceil(all.length / limit));
  return all.filter((_, i) => i % stride === 0);
}

const scenes = await Promise.all(
  Object.entries(sceneLoaders).map(async ([id, load]) => ({
    id,
    config: ((await load()).default as unknown as { config?: SceneConfig }).config,
  })),
);
const kit = scenes.filter((s): s is { id: string; config: SceneConfig } => Boolean(s.config));

describe("kit scenes", () => {
  it.each(kit)("$id gives a sound view for every control value", ({ config }) => {
    expect(new Set(config.controls.map((c) => c.key)).size).toBe(config.controls.length);
    for (const values of states(config)) {
      const view = config.view(stateOf(values));
      const where = JSON.stringify(values);
      const text = JSON.stringify(view, (_, v: unknown) =>
        typeof v === "number" && !Number.isFinite(v) ? "NaN" : v,
      );
      expect(text, where).not.toMatch(/NaN|undefined|Infinity|\[object/);
      expect(view.panels.length, where).toBeGreaterThan(0);
      expect(view.stats.length, where).toBeGreaterThan(0);
      expect(new Set(view.stats.map(([label]) => label)).size, where).toBe(view.stats.length);
      expect(view.note.length, where).toBeGreaterThan(10);
      for (const panel of view.panels) {
        if (panel.kind === "flow") {
          const ids = panel.nodes.map((n) => n.id);
          expect(new Set(ids).size, where).toBe(ids.length);
          for (const e of panel.edges) expect(ids, where).toEqual(expect.arrayContaining([e.from, e.to]));
          const places = panel.nodes.map((n) => `${n.x},${n.y}`);
          expect(new Set(places).size, `${where}: boxes overlap`).toBe(places.length);
        }
        if (panel.kind === "table")
          for (const row of panel.rows) expect(row.cells.length, where).toBe(panel.head.length);
        if (panel.kind === "bars") expect(panel.items.length, where).toBeGreaterThan(0);
        if (panel.kind === "lines")
          for (const s of panel.series) expect(s.pts.length, where).toBeGreaterThan(1);
        if (panel.kind === "scatter") {
          const [x0, x1, y0, y1] = panel.domain;
          for (const d of panel.dots) {
            expect(d.x >= x0 && d.x <= x1, `${where}: dot x ${d.x} outside`).toBe(true);
            expect(d.y >= y0 && d.y <= y1, `${where}: dot y ${d.y} outside`).toBe(true);
          }
        }
      }
    }
  });

  it.each(kit)("$id reacts to every control", ({ config }) => {
    for (const control of config.controls) {
      const changed = states(config, 200).some((base) => {
        const seen = choices(control).map((choice) =>
          JSON.stringify(config.view(stateOf({ ...base, [control.key]: choice }))),
        );
        return new Set(seen).size > 1;
      });
      expect(changed, `control ${control.key} changes nothing`).toBe(true);
    }
  });

  it("starts from valid values", () => {
    for (const { config } of kit)
      expect(() => config.view(stateOf(initialValues(config.controls)))).not.toThrow();
  });
});
