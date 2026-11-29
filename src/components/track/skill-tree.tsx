"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { SkillNode } from "@/components/ui/gamification";
import { ProgressRing } from "@/components/ui/progress-ring";
import { Meter } from "@/components/ui/meter";
import { StateBadge } from "@/components/ui/badges";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/primitives";
import { useProgress } from "@/lib/progress/use-progress";
import { completedIds, nodeState, type ModuleNode } from "@/lib/progress/derive";
import { cn } from "@/lib/utils";

type Level = { level: number; name: string; description: string };
type Area = { id: string; title: string };
type Tone = "ds" | "de" | "fnd";
type Edge = { d: string; kind: "needs" | "unlocks" };

/**
 * Curve between two cards that stays out of their text: cards in the same column are bracketed
 * through the left gutter, cards in different columns connect side to side.
 */
function curve(a: DOMRect, b: DOMRect, origin: DOMRect) {
  const y1 = a.top + a.height / 2 - origin.top;
  const y2 = b.top + b.height / 2 - origin.top;
  if (Math.abs(a.left - b.left) < a.width / 2) {
    const x1 = a.left - origin.left;
    const x2 = b.left - origin.left;
    const bulge = Math.min(x1, x2) - 18;
    return `M${x1},${y1} C${bulge},${y1} ${bulge},${y2} ${x2},${y2}`;
  }
  const right = b.left > a.left;
  const x1 = (right ? a.right : a.left) - origin.left;
  const x2 = (right ? b.left : b.right) - origin.left;
  const mid = (x1 + x2) / 2;
  return `M${x1},${y1} C${mid},${y1} ${mid},${y2} ${x2},${y2}`;
}

/**
 * Interactive roadmap: levels top to bottom, areas side by side. Hovering or focusing a module
 * draws what it builds on and what it unlocks. A plain list view is always available.
 */
export function SkillTree({
  modules,
  levels,
  areas,
  published,
  external,
  tone,
  trackTitle,
}: {
  modules: ModuleNode[];
  levels: Level[];
  areas: Area[];
  published: string[];
  /** Prerequisites that live in another track. */
  external: Record<string, string>;
  tone: Tone;
  trackTitle: string;
}) {
  const { progress } = useProgress();
  const [area, setArea] = useState("all");
  const [focus, setFocus] = useState<{ id: string; edges: Edge[] } | null>(null);
  const board = useRef<HTMLDivElement>(null);

  const publishedSet = useMemo(() => new Set(published), [published]);
  const completed = completedIds(progress);
  const inTrack = modules.filter((m) => m.published);
  const done = inTrack.filter((m) => completed.has(m.id)).length;
  const visible = area === "all" ? modules : modules.filter((m) => m.area === area);
  const titleOf = (id: string) => modules.find((m) => m.id === id)?.title ?? external[id] ?? id;

  const active = focus ? modules.find((m) => m.id === focus.id) : undefined;
  const unlocks = active ? modules.filter((m) => m.prerequisites.includes(active.id)) : [];
  const related = active ? new Set([active.id, ...active.prerequisites, ...unlocks.map((m) => m.id)]) : null;

  useEffect(() => {
    const clear = () => setFocus(null);
    window.addEventListener("resize", clear);
    return () => window.removeEventListener("resize", clear);
  }, []);

  function activate(id: string) {
    const root = board.current;
    const el = root?.querySelector<HTMLElement>(`[data-node="${id}"]`);
    if (!root || !el) return;
    const origin = root.getBoundingClientRect();
    const self = el.getBoundingClientRect();
    const rectOf = (other: string) =>
      root.querySelector<HTMLElement>(`[data-node="${other}"]`)?.getBoundingClientRect();
    const mod = modules.find((m) => m.id === id)!;
    const edges: Edge[] = [];
    for (const p of mod.prerequisites) {
      const r = rectOf(p);
      if (r) edges.push({ d: curve(r, self, origin), kind: "needs" });
    }
    for (const m of modules.filter((x) => x.prerequisites.includes(id))) {
      const r = rectOf(m.id);
      if (r) edges.push({ d: curve(self, r, origin), kind: "unlocks" });
    }
    setFocus({ id, edges });
  }

  const chip = (id: string, label: string) => (
    <button
      key={id}
      type="button"
      aria-pressed={area === id}
      onClick={() => {
        setArea(id);
        setFocus(null);
      }}
      className={cn(
        "rounded-full border px-3 py-1 text-xs whitespace-nowrap",
        area === id
          ? "border-ink-secondary bg-surface-3 text-ink"
          : "border-line text-ink-secondary hover:text-ink",
      )}
    >
      {label}
    </button>
  );

  return (
    <div>
      <div className="border-line bg-surface-1 mb-6 flex flex-wrap items-center gap-5 rounded-lg border p-4">
        <ProgressRing
          value={inTrack.length ? (done / inTrack.length) * 100 : 0}
          tone={tone}
          label={`${trackTitle}: share of published modules completed`}
        />
        <div className="min-w-0 flex-1">
          <p className="text-ink m-0 font-semibold">
            {done} of {inTrack.length} published modules completed
          </p>
          <p className="text-ink-secondary m-0 text-sm">
            {modules.length} modules are mapped. A module unlocks when its published prerequisites are
            complete, and you can open any of them at any time.
          </p>
        </div>
      </div>

      <Tabs defaultValue="tree">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <TabsList aria-label="View">
            <TabsTrigger value="tree">Skill tree</TabsTrigger>
            <TabsTrigger value="list">List</TabsTrigger>
          </TabsList>
          <div
            className="flex max-w-full gap-1.5 overflow-x-auto pb-1"
            role="group"
            aria-label="Filter by area"
          >
            {chip("all", "All areas")}
            {areas.map((a) => chip(a.id, a.title))}
          </div>
        </div>

        <TabsContent value="tree">
          <p className="text-ink-muted m-0 mb-3 hidden min-h-10 text-sm md:block">
            {active ? (
              <>
                <span className="text-ink font-medium">{active.title}</span>
                {" · builds on: "}
                {active.prerequisites.length ? active.prerequisites.map(titleOf).join(", ") : "nothing"}
                {" · unlocks: "}
                {unlocks.length ? unlocks.map((m) => m.title).join(", ") : "nothing yet"}
              </>
            ) : (
              "Hover or focus a module to see what it builds on (solid lines) and what it unlocks (dashed)."
            )}
          </p>
          <div ref={board} className="relative" onMouseLeave={() => setFocus(null)}>
            <svg
              aria-hidden
              className="pointer-events-none absolute inset-0 z-20 h-full w-full overflow-visible"
            >
              {focus?.edges.map((e, i) => (
                <path
                  key={i}
                  d={e.d}
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth={1.75}
                  strokeDasharray={e.kind === "unlocks" ? "5 4" : undefined}
                  opacity={0.85}
                />
              ))}
            </svg>
            {levels.map((lvl) => {
              const at = visible.filter((m) => m.level === lvl.level);
              if (!at.length) return null;
              const pub = at.filter((m) => m.published);
              const fin = pub.filter((m) => completed.has(m.id)).length;
              return (
                <section
                  key={lvl.level}
                  aria-labelledby={`level-${lvl.level}`}
                  className="border-line relative border-l pb-8 pl-5"
                >
                  <span
                    aria-hidden
                    className="bg-surface-2 border-ink-muted text-ink absolute top-0 -left-3 grid size-6 place-items-center rounded-full border font-mono text-[11px]"
                  >
                    {lvl.level}
                  </span>
                  <div className="mb-3 flex flex-wrap items-baseline gap-x-4 gap-y-1">
                    <h2 id={`level-${lvl.level}`} className="m-0 text-lg">
                      Level {lvl.level}: {lvl.name}
                    </h2>
                    <span className="text-ink-muted font-mono text-xs">
                      {pub.length ? `${fin}/${pub.length} done` : "none published yet"} · {at.length} mapped
                    </span>
                    <Meter
                      value={fin}
                      max={pub.length}
                      tone={tone}
                      label={`Level ${lvl.level} completion`}
                      className="w-28"
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2 xl:grid-cols-4">
                    {areas.map((a) => {
                      const mine = at.filter((m) => m.area === a.id);
                      if (!mine.length) return null;
                      return (
                        <div key={a.id} className="min-w-0">
                          <h3 className="text-ink-muted m-0 mb-2 font-mono text-[11px] font-medium tracking-widest uppercase">
                            {a.title}
                          </h3>
                          <ul className="m-0 grid list-none grid-cols-1 gap-2 p-0">
                            {mine.map((m) => (
                              <li
                                key={m.id}
                                data-node={m.id}
                                onMouseEnter={() => activate(m.id)}
                                onFocus={() => activate(m.id)}
                                onBlur={() => setFocus(null)}
                                className={cn(
                                  "transition-opacity duration-150",
                                  related && !related.has(m.id) && "opacity-40",
                                )}
                              >
                                <SkillNode
                                  href={m.href}
                                  title={m.title}
                                  level={m.level}
                                  track={tone}
                                  state={nodeState(m, progress, publishedSet)}
                                />
                              </li>
                            ))}
                          </ul>
                        </div>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="list">
          <div className="border-line bg-surface-1 overflow-x-auto rounded-lg border">
            <table className="m-0 w-full text-sm">
              <caption className="sr-only">{trackTitle} modules in level order</caption>
              <thead>
                <tr>
                  <th scope="col">Level</th>
                  <th scope="col">Module</th>
                  <th scope="col">Builds on</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {[...visible]
                  .sort((a, b) => a.level - b.level)
                  .map((m) => (
                    <tr key={m.id}>
                      <td className="font-mono">L{m.level}</td>
                      <th scope="row" className="font-medium">
                        <Link href={m.href}>{m.title}</Link>
                      </th>
                      <td className="text-ink-muted min-w-48">
                        {m.prerequisites.map(titleOf).join(", ") || "None"}
                      </td>
                      <td className="whitespace-nowrap">
                        <StateBadge state={nodeState(m, progress, publishedSet)} />
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
