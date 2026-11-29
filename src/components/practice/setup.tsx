"use client";
import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  Crosshair,
  GraduationCap,
  ListChecks,
  Shuffle,
  Target,
  Timer,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { dueIds, type PracticeHistory } from "@/lib/practice/history";
import type { QuestionMeta, TrackId } from "@/lib/practice/question";
import { matches, MODES, type Filter, type Mode } from "@/lib/practice/select";
import { MODE_LABEL, TRACK_LABEL } from "@/lib/practice/share";
import type { PracticeModule } from "@/lib/content/practice";
import { cn } from "@/lib/utils";

export interface Config {
  mode: Mode;
  filter: Filter;
  count: number;
  timeFactor: number;
}

export interface Area {
  id: string;
  title: string;
  track: TrackId;
}

const MODE_INFO: Record<Mode, { Icon: LucideIcon; blurb: string }> = {
  learn: { Icon: GraduationCap, blurb: "Corrections after every question. New questions first." },
  timed: { Icon: Timer, blurb: "One countdown, a time bonus, corrections at the end." },
  drill: { Icon: Target, blurb: "Stay on one track, area, module or topic." },
  mixed: { Icon: Shuffle, blurb: "Across your completed modules, due reviews first." },
  "weak-spots": { Icon: Crosshair, blurb: "Leans toward the topics and questions you miss." },
  module: { Icon: ListChecks, blurb: "All questions of one module. 70% completes it." },
};

const COUNTS = [5, 10, 20, Infinity];
const FACTORS = [1, 1.5, 2];

/** The configuration a URL such as `?mode=module&module=ds.ml.knn` asks for. */
export function configFromSearch(search: string, modules: PracticeModule[]): Config {
  const p = new URLSearchParams(search);
  const mode = MODES.find((m) => m === p.get("mode")) ?? "learn";
  const moduleId = modules.find((m) => m.id === p.get("module"))?.id;
  return { mode, filter: moduleId ? { moduleId } : {}, count: 10, timeFactor: 1 };
}

function Segmented({
  legend,
  name,
  value,
  options,
  onChange,
}: {
  legend: string;
  name: string;
  value: number;
  options: { value: number; label: string }[];
  onChange: (v: number) => void;
}) {
  return (
    <fieldset className="m-0 border-0 p-0">
      <legend className="text-ink mb-1.5 p-0 text-sm font-medium">{legend}</legend>
      <div className="border-line bg-surface-1 inline-flex flex-wrap gap-1 rounded-md border p-1">
        {options.map((o) => (
          <label
            key={o.label}
            className={cn(
              "cursor-pointer rounded px-3 py-1.5 text-sm transition-colors",
              "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-[var(--focus)]",
              value === o.value ? "bg-surface-3 text-ink font-medium" : "text-ink-secondary hover:text-ink",
            )}
          >
            <input
              type="radio"
              name={name}
              className="sr-only"
              checked={value === o.value}
              onChange={() => onChange(o.value)}
            />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Select({
  label,
  value,
  onChange,
  options,
  all,
}: {
  label: string;
  value: string | undefined;
  onChange: (v: string | undefined) => void;
  options: { value: string; label: string }[];
  all: string;
}) {
  return (
    <label className="grid min-w-0 gap-1.5 text-sm">
      <span className="text-ink font-medium">{label}</span>
      <select
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value || undefined)}
        className="border-line bg-surface-1 text-ink h-10 w-full min-w-0 rounded-md border px-2"
      >
        <option value="">{all}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function Setup({
  index,
  modules,
  areas,
  initial,
  history,
  ready,
  busy,
  onStart,
}: {
  index: QuestionMeta[];
  modules: PracticeModule[];
  areas: Area[];
  initial: Config;
  history: PracticeHistory;
  ready: boolean;
  busy: boolean;
  onStart: (config: Config) => void;
}) {
  const [edit, setEdit] = useState<Partial<Config>>({});
  const config = { ...initial, ...edit };
  const { mode, filter, count, timeFactor } = config;
  const needsModule = mode === "module" && !filter.moduleId;

  const matching = index.filter((q) => matches(q, filter));
  const size = needsModule ? 0 : mode === "module" ? matching.length : Math.min(count, matching.length);
  const seconds = matching.length
    ? (matching.reduce((s, q) => s + q.estimatedSeconds, 0) / matching.length) * size * timeFactor
    : 0;
  const due = ready ? dueIds(history, new Date()).filter((id) => index.some((q) => q.id === id)).length : 0;

  const setFilter = (next: Filter) => setEdit((e) => ({ ...e, filter: next }));
  const scopedAreas = areas.filter(
    (a) => index.some((q) => q.area === a.id) && (!filter.track || a.track === filter.track),
  );
  const scopedModules = modules.filter(
    (m) => (!filter.track || m.track === filter.track) && (!filter.area || m.area === filter.area),
  );
  const tags = [
    ...new Set(index.filter((q) => matches(q, { ...filter, tag: undefined })).flatMap((q) => q.tags)),
  ].sort();
  const tracks = [...new Set(index.map((q) => q.track))];

  return (
    <div className="grid gap-6">
      {due > 0 && (
        <div className="border-accent/50 bg-accent-soft flex flex-wrap items-center gap-3 rounded-lg border p-4">
          <CalendarClock size={20} className="text-accent" aria-hidden />
          <p className="text-ink m-0 text-sm">
            <span className="font-semibold">
              {due} question{due === 1 ? "" : "s"} due for review.
            </span>{" "}
            Reviewing them now keeps them in memory.
          </p>
          <Button
            size="sm"
            className="ml-auto"
            disabled={busy}
            onClick={() => onStart({ mode: "mixed", filter: {}, count: Math.min(due, 20), timeFactor: 1 })}
          >
            Review due <ArrowRight size={14} aria-hidden />
          </Button>
        </div>
      )}

      <form
        className="grid gap-6"
        onSubmit={(e) => {
          e.preventDefault();
          onStart(config);
        }}
      >
        <fieldset className="m-0 border-0 p-0">
          <legend className="font-display mb-2 p-0 text-lg font-semibold">Mode</legend>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {MODES.map((m) => {
              const { Icon, blurb } = MODE_INFO[m];
              return (
                <label
                  key={m}
                  className={cn(
                    "flex cursor-pointer gap-3 rounded-lg border p-3 transition-colors",
                    "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--focus)]",
                    mode === m
                      ? "border-accent bg-accent-soft"
                      : "border-line bg-surface-1 hover:bg-surface-3",
                  )}
                >
                  <input
                    type="radio"
                    name="mode"
                    value={m}
                    checked={mode === m}
                    onChange={() => setEdit((e) => ({ ...e, mode: m }))}
                    className="sr-only"
                  />
                  <Icon
                    size={20}
                    strokeWidth={1.5}
                    className={cn("mt-0.5 shrink-0", mode === m ? "text-accent" : "text-ink-muted")}
                    aria-hidden
                  />
                  <span className="min-w-0">
                    <span className="text-ink block text-sm font-semibold">{MODE_LABEL[m]}</span>
                    <span className="text-ink-secondary block text-xs">{blurb}</span>
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <fieldset className="m-0 border-0 p-0">
          <legend className="font-display mb-2 p-0 text-lg font-semibold">Questions</legend>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {mode !== "module" && (
              <>
                <Select
                  label="Track"
                  all="All tracks"
                  value={filter.track}
                  options={tracks.map((t) => ({ value: t, label: TRACK_LABEL[t] }))}
                  onChange={(v) => setFilter({ track: v as TrackId | undefined })}
                />
                <Select
                  label="Area"
                  all="All areas"
                  value={filter.area}
                  options={scopedAreas.map((a) => ({ value: a.id, label: a.title }))}
                  onChange={(v) => setFilter({ track: filter.track, area: v })}
                />
              </>
            )}
            <Select
              label="Module"
              all={mode === "module" ? "Choose a module" : "All modules"}
              value={filter.moduleId}
              options={(mode === "module" ? modules : scopedModules).map((m) => ({
                value: m.id,
                label: m.title,
              }))}
              onChange={(v) => setFilter({ ...filter, moduleId: v, tag: undefined })}
            />
            {mode !== "module" && (
              <Select
                label="Topic"
                all="All topics"
                value={filter.tag}
                options={tags.map((t) => ({ value: t, label: t.replace(/-/g, " ") }))}
                onChange={(v) => setFilter({ ...filter, tag: v })}
              />
            )}
          </div>
        </fieldset>

        <div className="flex flex-wrap gap-6">
          {mode !== "module" && (
            <Segmented
              legend="How many"
              name="count"
              value={count}
              options={COUNTS.map((c) => ({ value: c, label: Number.isFinite(c) ? String(c) : "All" }))}
              onChange={(v) => setEdit((e) => ({ ...e, count: v }))}
            />
          )}
          {mode === "timed" && (
            <Segmented
              legend="Time allowance"
              name="time"
              value={timeFactor}
              options={FACTORS.map((f) => ({ value: f, label: f === 1 ? "Standard" : `${f}×` }))}
              onChange={(v) => setEdit((e) => ({ ...e, timeFactor: v }))}
            />
          )}
        </div>

        <div className="border-line flex flex-wrap items-center gap-4 border-t pt-4">
          <Button type="submit" size="lg" disabled={!size || busy}>
            {busy ? "Loading questions" : "Start session"} <ArrowRight size={18} aria-hidden />
          </Button>
          <p role="status" className="text-ink-secondary m-0 text-sm">
            {needsModule
              ? "Choose a module to take its quiz."
              : size === 0
                ? "No question matches these filters."
                : `${size} of ${matching.length} matching question${matching.length === 1 ? "" : "s"}` +
                  (mode === "timed" ? `, about ${Math.max(1, Math.round(seconds / 60))} minutes` : "")}
          </p>
          <Link href="/practice/mcq/bank" className="ml-auto text-sm">
            Read the whole question bank
          </Link>
        </div>
      </form>
    </div>
  );
}
