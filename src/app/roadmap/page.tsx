import Link from "next/link";
import type { Metadata } from "next";
import { getCurriculum, getModule, moduleHref } from "@/lib/content";

export const metadata: Metadata = {
  title: "Roadmap",
  description: "Every DataPath module in prerequisite order.",
};

export default function RoadmapPage() {
  const { graph } = getCurriculum();
  return (
    <>
      <h1>Full roadmap</h1>
      <p className="muted">
        All modules in an order that respects prerequisites (a visual skill tree comes in the design phase).
      </p>
      <ol>
        {graph.topologicalOrder.map((id) => {
          const m = getModule(id)!;
          return (
            <li key={id}>
              <Link href={moduleHref(m)}>{m.title}</Link>{" "}
              <span className="muted">
                ({m.track}, L{m.level})
              </span>
              {m.prerequisites.length > 0 && (
                <span className="muted"> ← {m.prerequisites.map((p) => getModule(p)?.title).join(", ")}</span>
              )}
            </li>
          );
        })}
      </ol>
    </>
  );
}
