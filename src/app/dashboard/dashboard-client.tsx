"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowRight, CalendarClock, Radar } from "lucide-react";
import { useProgress } from "@/lib/progress/use-progress";
import { usePractice } from "@/lib/progress/use-practice";
import { dueIds } from "@/lib/practice/history";
import { masteryFraction } from "@/lib/practice/scoring";
import {
  completedIds,
  coverageByLevel,
  daysSinceActive,
  heatmap,
  localDay,
  nodeState,
  streaks,
  type ModuleNode,
} from "@/lib/progress/derive";
import { readiness } from "@/lib/practice/readiness";
import { ProgressRing } from "@/components/ui/progress-ring";
import { Meter } from "@/components/ui/meter";
import { StreakFlame } from "@/components/ui/gamification";
import { StateBadge } from "@/components/ui/badges";
import { EmptyState, Skeleton } from "@/components/ui/feedback";
import { Reveal } from "@/components/ui/motion-extras";
import { Button } from "@/components/ui/button";
import { ActivityHeatmap } from "@/components/charts/activity-heatmap";
import { TopicMastery } from "@/components/charts/topic-mastery";

const TRACKS = [
  { id: "foundations", title: "Shared Foundations", tone: "fnd" },
  { id: "data-scientist", title: "Data Scientist", tone: "ds" },
  { id: "data-engineer", title: "Data Engineer", tone: "de" },
] as const;

const panel = "border-line bg-surface-1 rounded-lg border p-4 sm:p-5";

function Loading() {
  return (
    <div role="status" aria-label="Loading your progress" className="grid gap-4">
      <Skeleton className="h-9 w-56" />
      <div className="grid gap-4 md:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-64" />
        ))}
      </div>
      <Skeleton className="h-40" />
    </div>
  );
}

/** How many of the weakest topics the radar shows. */
const WEAKEST = 8;

export function DashboardClient({
  modules,
  questionIds,
  trackTags,
}: {
  modules: ModuleNode[];
  questionIds: string[];
  trackTags: Record<ModuleNode["track"], string[]>;
}) {
  const { ready, progress, activity } = useProgress();
  const { history } = usePractice();
  const [now] = useState(() => new Date());
  const today = localDay(now);
  if (!ready) return <Loading />;

  const known = new Set(questionIds);
  const due = dueIds(history, now).filter((id) => known.has(id)).length;
  const ratings = new Map(Object.entries(history.mastery).map(([tag, m]) => [tag, m.rating]));
  const weakest = [...ratings]
    .map(([tag, rating]) => ({ topic: tag.replace(/-/g, " "), mastery: masteryFraction(rating) }))
    .sort((a, b) => a.mastery - b.mastery || a.topic.localeCompare(b.topic))
    .slice(0, WEAKEST);

  const byId = new Map(modules.map((m) => [m.id, m]));
  const published = new Set(modules.filter((m) => m.published).map((m) => m.id));
  const completed = completedIds(progress);
  const streak = streaks(Object.keys(activity), today);
  const idle = daysSinceActive(activity, today);

  const recent = [...progress.values()]
    .filter((p) => p.status === "in_progress" && byId.has(p.moduleId))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 5);
  const upNext = modules.filter((m) => nodeState(m, progress, published) === "available").slice(0, 3);

  const moduleRow = (m: ModuleNode) => (
    <li
      key={m.id}
      className="border-line flex items-center justify-between gap-3 border-b py-2 last:border-b-0"
    >
      <div className="min-w-0">
        <Link href={m.href} className="font-medium">
          {m.title}
        </Link>
        <p className="text-ink-muted m-0 font-mono text-[11px]">
          {TRACKS.find((t) => t.id === m.track)?.title} · L{m.level}
        </p>
      </div>
      <StateBadge state={nodeState(m, progress, published)} />
    </li>
  );

  return (
    <div className="grid gap-6">
      <Reveal className="flex flex-wrap items-center gap-4">
        <StreakFlame days={streak.current} />
        <span className="text-ink-secondary text-sm">
          Longest streak: <span className="text-ink font-mono">{streak.longest}</span> · Completed:{" "}
          <span className="text-ink font-mono">
            {[...completed].filter((id) => published.has(id)).length}
          </span>{" "}
          of <span className="text-ink font-mono">{published.size}</span> published modules
        </span>
        <span className="text-ink-muted text-sm">Saved in this browser. Sign in to sync across devices.</span>
      </Reveal>

      {due > 0 && (
        <div className="border-accent/50 bg-accent-soft flex flex-wrap items-center gap-3 rounded-lg border p-4">
          <CalendarClock size={20} className="text-accent" aria-hidden />
          <p className="text-ink m-0 text-sm font-semibold">
            Due today: {due} question{due === 1 ? "" : "s"}
          </p>
          <Button asChild size="sm" className="ml-auto">
            <Link href="/practice/mcq?mode=mixed" className="no-underline">
              Review now <ArrowRight size={14} aria-hidden />
            </Link>
          </Button>
        </div>
      )}

      <section aria-labelledby="readiness">
        <h2 id="readiness" className="mt-0">
          Interview readiness
        </h2>
        <div className="grid gap-4 lg:grid-cols-3">
          {TRACKS.map((t, i) => {
            const mine = modules.filter((m) => m.track === t.id);
            // career tracks are judged together with the foundations they build on
            const scope =
              t.id === "foundations" ? mine : [...mine, ...modules.filter((m) => m.track === "foundations")];
            const score = readiness({
              modules: scope,
              completed,
              tagRatings: ratings,
              trackTags:
                t.id === "foundations"
                  ? trackTags.foundations
                  : [...new Set([...trackTags[t.id], ...trackTags.foundations])],
              daysSinceActive: idle,
            });
            const started =
              scope.some((m) => completed.has(m.id)) || trackTags[t.id].some((tag) => ratings.has(tag));
            return (
              <Reveal key={t.id} index={i + 1} className={panel}>
                <div className="flex items-center gap-4">
                  <ProgressRing
                    value={score}
                    display={score === 0 && started ? "<1%" : undefined}
                    tone={t.tone}
                    label={`${t.title} readiness`}
                  />
                  <h3 className="m-0">{t.title}</h3>
                </div>
                <p className="text-ink-muted mt-3 mb-1 text-xs">Completed, of published, by level</p>
                <ul className="m-0 list-none p-0">
                  {coverageByLevel(mine, completed)
                    .filter((l) => l.total > 0)
                    .map((l) => (
                      <li
                        key={l.level}
                        className="grid grid-cols-[1.75rem_minmax(0,1fr)_3.5rem] items-center gap-2 py-1"
                      >
                        <span className="text-ink-secondary font-mono text-xs">L{l.level}</span>
                        <Meter
                          value={l.completed}
                          max={l.published}
                          tone={t.tone}
                          label={`${t.title} level ${l.level} completion`}
                        />
                        <span className="text-ink text-right font-mono text-xs tabular-nums">
                          {l.published ? `${l.completed}/${l.published}` : "soon"}
                        </span>
                      </li>
                    ))}
                </ul>
              </Reveal>
            );
          })}
        </div>
        <p className="text-ink-muted text-sm">
          Readiness is out of 100: 40 points for lessons completed across the whole track (higher levels weigh
          more) and 60 for quiz mastery across its topics. It eases off after two weeks without study.
        </p>
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <section aria-labelledby="continue" className={panel}>
          <h2 id="continue" className="mt-0 text-lg">
            Continue where you left off
          </h2>
          {recent.length ? (
            <ul className="m-0 list-none p-0">{recent.map((p) => moduleRow(byId.get(p.moduleId)!))}</ul>
          ) : (
            <p className="text-ink-secondary text-sm">
              Nothing in progress. <Link href="/foundations">Start with the foundations</Link> or pick a
              module under Up next.
            </p>
          )}
        </section>
        <section aria-labelledby="next" className={panel}>
          <h2 id="next" className="mt-0 text-lg">
            Up next
          </h2>
          {upNext.length ? (
            <ul className="m-0 list-none p-0">{upNext.map(moduleRow)}</ul>
          ) : (
            <p className="text-ink-secondary text-sm">
              Every unlocked module is started or done. New lessons are published in batches.
            </p>
          )}
        </section>
      </div>

      <section aria-labelledby="activity" className={panel}>
        <h2 id="activity" className="mt-0 text-lg">
          Activity
        </h2>
        <ActivityHeatmap weeks={heatmap(activity, today, 26)} />
      </section>

      <section aria-labelledby="weak">
        <h2 id="weak" className="mt-0 text-lg">
          Weak topics
        </h2>
        {weakest.length ? (
          <div className={panel}>
            <TopicMastery topics={weakest} />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <p className="text-ink-muted m-0 text-xs">
                Mastery rises with correct answers to harder questions. Showing your {weakest.length} weakest
                topics.
              </p>
              <Button asChild variant="secondary" size="sm">
                <Link href="/practice/mcq?mode=weak-spots" className="no-underline">
                  Practise weak spots <ArrowRight size={14} aria-hidden />
                </Link>
              </Button>
            </div>
          </div>
        ) : (
          <EmptyState
            icon={Radar}
            title="No quiz results yet"
            action={
              <Button asChild variant="secondary">
                <Link href="/practice/mcq" className="no-underline">
                  Start a session <ArrowRight size={16} aria-hidden />
                </Link>
              </Button>
            }
          >
            Answer a few questions and your weakest topics appear here first.
          </EmptyState>
        )}
      </section>
    </div>
  );
}
