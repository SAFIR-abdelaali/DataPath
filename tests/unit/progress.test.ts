import { describe, expect, it } from "vitest";
import {
  completesLevel,
  coverageByLevel,
  dayFromNumber,
  dayNumber,
  daysSinceActive,
  heatmap,
  localDay,
  nodeState,
  streaks,
  type ModuleNode,
} from "@/lib/progress/derive";
import type { ModuleProgress } from "@/lib/progress/store";

const mod = (id: string, over: Partial<ModuleNode> = {}): ModuleNode => ({
  id,
  title: id,
  track: "data-scientist",
  area: "ml",
  level: 1,
  href: `/x/${id}`,
  published: true,
  prerequisites: [],
  ...over,
});
const done = (...ids: string[]) =>
  new Map<string, ModuleProgress>(
    ids.map((id) => [id, { moduleId: id, status: "completed", progressPct: 100, updatedAt: "" }]),
  );

describe("nodeState", () => {
  const published = new Set(["a", "b"]);
  const b = mod("b", { prerequisites: ["a", "planned-one"] });
  it("locks until every published prerequisite is completed", () => {
    expect(nodeState(b, new Map(), published)).toBe("locked");
    expect(nodeState(b, done("a"), published)).toBe("available");
  });
  it("never blocks on an unpublished prerequisite", () => {
    expect(nodeState(mod("b", { prerequisites: ["planned-one"] }), new Map(), published)).toBe("available");
  });
  it("reports the learner's own status, and planned modules as planned", () => {
    expect(nodeState(b, done("b"), published)).toBe("completed");
    expect(nodeState(mod("c", { published: false }), done("c"), published)).toBe("planned");
  });
});

describe("levels", () => {
  const mods = [mod("a"), mod("b"), mod("c", { published: false }), mod("d", { level: 2 })];
  it("counts totals, published and completed per level", () => {
    expect(coverageByLevel(mods, new Set(["a"]))[1]).toEqual({
      level: 1,
      total: 3,
      published: 2,
      completed: 1,
    });
  });
  it("detects when a completion finishes the published modules of a level", () => {
    expect(completesLevel(mods, "a", new Set())).toBe(false);
    expect(completesLevel(mods, "b", new Set(["a"]))).toBe(true);
  });
});

describe("days and streaks", () => {
  it("round-trips day numbers across month and leap boundaries", () => {
    expect(dayNumber("2028-03-01") - dayNumber("2028-02-28")).toBe(2);
    expect(dayFromNumber(dayNumber("2026-12-31") + 1)).toBe("2027-01-01");
    expect(localDay(new Date(2026, 0, 5, 23, 59))).toBe("2026-01-05");
  });
  it("keeps the streak alive until a full day is missed", () => {
    const days = ["2026-03-01", "2026-03-02", "2026-03-03"];
    expect(streaks(days, "2026-03-03")).toEqual({ current: 3, longest: 3 });
    expect(streaks(days, "2026-03-04").current).toBe(3);
    expect(streaks(days, "2026-03-05")).toEqual({ current: 0, longest: 3 });
    expect(streaks([], "2026-03-05")).toEqual({ current: 0, longest: 0 });
  });
  it("builds Monday-first weeks ending in the current week", () => {
    // 2026-11-29 is a Sunday
    const grid = heatmap({ "2026-11-29": ["a", "b", "c"], "2026-11-23": ["a"] }, "2026-11-29", 4);
    expect(grid).toHaveLength(4);
    const last = grid[3]!;
    expect(last[0]).toMatchObject({ day: "2026-11-23", count: 1, level: 1, future: false });
    expect(last[6]).toMatchObject({ day: "2026-11-29", count: 3, level: 3 });
    expect(heatmap({}, "2026-11-25", 1)[0]!.filter((c) => c.future)).toHaveLength(4);
  });
  it("measures days since the last activity", () => {
    expect(daysSinceActive({ "2026-03-01": ["a"] }, "2026-03-11")).toBe(10);
    expect(daysSinceActive({}, "2026-03-11")).toBe(0);
  });
});
