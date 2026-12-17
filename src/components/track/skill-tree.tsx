"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { SkillNode } from "@/components/ui/gamification";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/primitives";
import type { ModuleNode } from "@/lib/content/node-types";
import { cn } from "@/lib/utils";

type Chapter = { id: string; title: string; description: string; modules: string[] };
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
 * Interactive roadmap: chapters top to bottom, modules in study order. Hovering or focusing a module
 * draws what it builds on and what it leads to. A plain list view is always available.
 */
export function SkillTree({
  modules,
  chapters,
  areas,
  external,
  tone,
  trackTitle,
}: {
  modules: ModuleNode[];
  chapters: Chapter[];
  areas: Area[];
  /** Prerequisites that live in another track. */
  external: Record<string, string>;
  tone: Tone;
  trackTitle: string;
}) {
  const [area, setArea] = useState("all");
  const [focus, setFocus] = useState<{ id: string; edges: Edge[] } | null>(null);
  const board = useRef<HTMLDivElement>(null);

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
        "rounded-full border px-3 py-1 text-xs whitespace-nowrap transition-colors",
        area === id
          ? "border-accent bg-accent-soft text-ink shadow-[0_0_14px_-4px_var(--accent)]"
          : "border-line text-ink-secondary hover:text-ink",
      )}
    >
      {label}
    </button>
  );

  return (
    <div>
      <Tabs defaultValue="tree" className="grid gap-x-8 lg:grid-cols-[minmax(0,1fr)_15rem]">
        <aside className="mb-5 min-w-0 lg:order-2 lg:mb-0">
          <div className="lg:border-line lg:bg-surface-1 lg:sticky lg:top-20 lg:rounded-lg lg:border lg:p-4">
            <p className="text-ink m-0 mb-2 hidden text-xs font-semibold tracking-widest uppercase lg:block">
              Topics
            </p>
            <div
              className="flex max-w-full gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:items-start lg:overflow-visible"
              role="group"
              aria-label="Filter by area"
            >
              {chip("all", "All areas")}
              {areas.map((a) => chip(a.id, a.title))}
            </div>
          </div>
        </aside>
        <div className="min-w-0 lg:order-1">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <TabsList aria-label="View">
              <TabsTrigger value="tree">Skill tree</TabsTrigger>
              <TabsTrigger value="list">List</TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="tree">
            <p className="text-ink-muted m-0 mb-3 hidden min-h-10 text-sm md:block">
              {active ? (
                <>
                  <span className="text-ink font-medium">{active.title}</span>
                  {" · builds on: "}
                  {active.prerequisites.length ? active.prerequisites.map(titleOf).join(", ") : "nothing"}
                  {" · leads to: "}
                  {unlocks.length ? unlocks.map((m) => m.title).join(", ") : "nothing yet"}
                </>
              ) : (
                "Hover or focus a module to see what it builds on (solid lines) and what it leads to (dashed)."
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
              {chapters.map((chapter, index) => {
                const at = visible.filter((m) => chapter.modules.includes(m.id));
                if (!at.length) return null;
                return (
                  <section
                    key={chapter.id}
                    aria-labelledby={`chapter-${chapter.id}`}
                    className="border-line relative border-l pb-8 pl-5"
                  >
                    <span
                      aria-hidden
                      className="bg-surface-2 border-ink-muted text-ink absolute top-0 -left-3 grid size-6 place-items-center rounded-full border font-mono text-[11px]"
                    >
                      {index + 1}
                    </span>
                    <div className="mb-3 flex flex-wrap items-baseline gap-x-4 gap-y-1">
                      <h2 id={`chapter-${chapter.id}`} className="m-0 text-lg">
                        {chapter.title}
                      </h2>
                      <span className="text-ink-muted text-sm">{chapter.description}</span>
                    </div>
                    <ol className="m-0 grid list-none grid-cols-1 gap-2.5 p-0">
                      {at.map((m) => (
                        <li
                          key={m.id}
                          data-node={m.id}
                          onMouseEnter={() => activate(m.id)}
                          onFocus={() => activate(m.id)}
                          onBlur={() => setFocus(null)}
                          className={cn(
                            "min-w-0 transition-opacity duration-150",
                            related && !related.has(m.id) && "opacity-40",
                          )}
                        >
                          <SkillNode
                            href={m.href}
                            title={m.title}
                            step={m.step}
                            track={tone}
                            published={m.published}
                          />
                        </li>
                      ))}
                    </ol>
                  </section>
                );
              })}
            </div>
          </TabsContent>

          <TabsContent value="list">
            <div className="border-line bg-surface-1 overflow-x-auto rounded-lg border">
              <table className="m-0 w-full text-sm">
                <caption className="sr-only">{trackTitle} modules in study order</caption>
                <thead>
                  <tr>
                    <th scope="col">Step</th>
                    <th scope="col">Module</th>
                    <th scope="col">Builds on</th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((m) => (
                    <tr key={m.id}>
                      <td className="font-mono">{m.step}</td>
                      <th scope="row" className="font-medium">
                        <Link href={m.href}>{m.title}</Link>
                        {!m.published && <span className="text-ink-muted font-normal"> (coming soon)</span>}
                      </th>
                      <td className="text-ink-muted min-w-48">
                        {m.prerequisites.map(titleOf).join(", ") || "None"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}
