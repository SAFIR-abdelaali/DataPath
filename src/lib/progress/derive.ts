// Pure views over progress data (no React, no storage). Unit-tested in tests/unit/progress.test.ts.
import type { ModuleProgress } from "./store";

export type NodeState = "locked" | "available" | "in_progress" | "completed" | "planned";

export interface ModuleNode {
  id: string;
  title: string;
  track: "foundations" | "data-scientist" | "data-engineer";
  area: string;
  level: number;
  href: string;
  published: boolean;
  prerequisites: string[];
}

export type ProgressMap = ReadonlyMap<string, ModuleProgress>;
/** Day (YYYY-MM-DD, local time) → ids of the modules touched that day. */
export type ActivityLog = Record<string, string[]>;

/**
 * State of a module in the skill tree. A module is locked until every *published* prerequisite
 * is completed: unpublished prerequisites cannot be completed, so they never block.
 */
export function nodeState(m: ModuleNode, progress: ProgressMap, published: ReadonlySet<string>): NodeState {
  if (!m.published) return "planned";
  const mine = progress.get(m.id)?.status;
  if (mine === "completed") return "completed";
  if (mine === "in_progress") return "in_progress";
  const blocked = m.prerequisites.some((p) => published.has(p) && progress.get(p)?.status !== "completed");
  return blocked ? "locked" : "available";
}

export const completedIds = (progress: ProgressMap) =>
  new Set([...progress.values()].filter((p) => p.status === "completed").map((p) => p.moduleId));

export function coverageByLevel(modules: ModuleNode[], completed: ReadonlySet<string>) {
  return [0, 1, 2, 3, 4].map((level) => {
    const at = modules.filter((m) => m.level === level);
    return {
      level,
      total: at.length,
      published: at.filter((m) => m.published).length,
      completed: at.filter((m) => completed.has(m.id)).length,
    };
  });
}

/** True when completing `moduleId` finishes every published module of its level within its track. */
export function completesLevel(modules: ModuleNode[], moduleId: string, completed: ReadonlySet<string>) {
  const m = modules.find((x) => x.id === moduleId);
  if (!m) return false;
  const peers = modules.filter((x) => x.track === m.track && x.level === m.level && x.published);
  return peers.length > 0 && peers.every((x) => x.id === moduleId || completed.has(x.id));
}

// ---------- days, streaks, heatmap ----------
export function localDay(d: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
/** Day number (days since the epoch) of a YYYY-MM-DD string; timezone independent. */
export function dayNumber(day: string): number {
  const [y, m, d] = day.split("-").map(Number);
  return Math.round(Date.UTC(y!, m! - 1, d!) / 86_400_000);
}
export function dayFromNumber(n: number): string {
  return new Date(n * 86_400_000).toISOString().slice(0, 10);
}

/** Current streak counts consecutive active days ending today, or yesterday (not yet broken). */
export function streaks(activeDays: string[], today: string) {
  const days = [...new Set(activeDays.map(dayNumber))].sort((a, b) => a - b);
  let longest = 0;
  let run = 0;
  let prev: number | null = null;
  for (const d of days) {
    run = prev !== null && d === prev + 1 ? run + 1 : 1;
    longest = Math.max(longest, run);
    prev = d;
  }
  const t = dayNumber(today);
  const set = new Set(days);
  let end = set.has(t) ? t : set.has(t - 1) ? t - 1 : null;
  let current = 0;
  while (end !== null && set.has(end)) {
    current++;
    end--;
  }
  return { current, longest };
}

export interface HeatCell {
  day: string;
  count: number;
  /** 0 (none) to 4 (most). */
  level: 0 | 1 | 2 | 3 | 4;
  future: boolean;
}

const binOf = (count: number): HeatCell["level"] =>
  count === 0 ? 0 : count === 1 ? 1 : count === 2 ? 2 : count <= 4 ? 3 : 4;

/** `weeks` columns of Monday-first weeks, the last column containing today. */
export function heatmap(activity: ActivityLog, today: string, weeks: number): HeatCell[][] {
  const t = dayNumber(today);
  const weekday = (new Date(t * 86_400_000).getUTCDay() + 6) % 7; // Monday = 0
  const start = t - weekday - 7 * (weeks - 1);
  return Array.from({ length: weeks }, (_, w) =>
    Array.from({ length: 7 }, (_, i) => {
      const n = start + w * 7 + i;
      const day = dayFromNumber(n);
      const count = activity[day]?.length ?? 0;
      return { day, count, level: binOf(count), future: n > t };
    }),
  );
}

export function daysSinceActive(activity: ActivityLog, today: string): number {
  const days = Object.keys(activity).map(dayNumber);
  return days.length ? Math.max(0, dayNumber(today) - Math.max(...days)) : 0;
}
