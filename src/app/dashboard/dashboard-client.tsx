"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { syncedProgressStore, type ModuleProgress } from "@/lib/progress/store";

type Mod = { id: string; title: string; track: string; level: number; href: string };
const TRACKS = ["foundations", "data-scientist", "data-engineer"] as const;

export function DashboardClient({ modules }: { modules: Mod[] }) {
  const [progress, setProgress] = useState<ModuleProgress[] | null>(null);
  useEffect(() => {
    void syncedProgressStore.getAll().then(setProgress);
  }, []);
  if (!progress) return <p className="muted">Loading your progress…</p>;

  const byId = new Map(modules.map((m) => [m.id, m]));
  const started = progress
    .filter((p) => byId.has(p.moduleId))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  return (
    <>
      <p className="muted">Progress is saved in this browser. Sign in to sync it across devices.</p>
      <h2>Continue where you left off</h2>
      {started.length === 0 ? (
        <p>
          Nothing yet. <Link href="/foundations">Start with the foundations</Link>.
        </p>
      ) : (
        <ul>
          {started.slice(0, 5).map((p) => {
            const m = byId.get(p.moduleId)!;
            return (
              <li key={p.moduleId}>
                <Link href={m.href}>{m.title}</Link>{" "}
                <span className="badge">{p.status.replace("_", " ")}</span>
              </li>
            );
          })}
        </ul>
      )}
      <h2>By track</h2>
      <table>
        <thead>
          <tr>
            <th scope="col">Track</th>
            <th scope="col">Started</th>
            <th scope="col">Completed</th>
            <th scope="col">Modules</th>
          </tr>
        </thead>
        <tbody>
          {TRACKS.map((t) => {
            const ids = new Set(modules.filter((m) => m.track === t).map((m) => m.id));
            const mine = progress.filter((p) => ids.has(p.moduleId));
            return (
              <tr key={t}>
                <th scope="row">{t}</th>
                <td>{mine.length}</td>
                <td>{mine.filter((p) => p.status === "completed").length}</td>
                <td>{ids.size}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="muted">
        Readiness scores, streaks, the weak-topic radar and the activity heatmap arrive with the practice
        engine and design phases.
      </p>
    </>
  );
}
