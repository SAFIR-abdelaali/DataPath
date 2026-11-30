"use client";
import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowRight, Check, ChevronDown, Circle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badges";
import { EmptyState, Skeleton } from "@/components/ui/feedback";
import { bankSearch, matchesBank, parseBankSearch, type BankFilter } from "@/lib/practice/bank";
import type { PracticeQuestion, QuestionMeta } from "@/lib/practice/question";
import { TRACK_LABEL } from "@/lib/practice/share";
import type { PracticeModule } from "@/lib/content/practice";
import { usePractice } from "@/lib/progress/use-practice";
import { Correction } from "./correction";
import { Html } from "./html";
import { SelectField } from "./select-field";
import type { Area } from "./setup";

export type BankItem = QuestionMeta & { stemHtml: string };

/** Rows added each time the reader asks for more. */
const PAGE = 20;
const URL_EVENT = "datapath:bank-url";

const TYPE_LABEL = { single: "Single answer", multi: "Several answers", ordering: "Ordering" } as const;

function subscribe(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  window.addEventListener(URL_EVENT, onChange);
  return () => {
    window.removeEventListener("popstate", onChange);
    window.removeEventListener(URL_EVENT, onChange);
  };
}
const search = () => window.location.search;

/** One question: the stem, then (once opened) its options, then the corrections on request. */
function Row({
  item,
  module: lesson,
  seen,
}: {
  item: BankItem;
  module?: PracticeModule | undefined;
  seen: boolean;
}) {
  const [question, setQuestion] = useState<PracticeQuestion | null>(null);
  const [failed, setFailed] = useState(false);
  const [answers, setAnswers] = useState(false);

  async function load() {
    if (question) return;
    setFailed(false);
    try {
      const res = await fetch(`/practice/data/${item.moduleId}`);
      if (!res.ok) throw new Error(String(res.status));
      const found = ((await res.json()) as PracticeQuestion[]).find((q) => q.id === item.id);
      if (!found) throw new Error("missing");
      setQuestion(found);
    } catch {
      setFailed(true);
    }
  }

  return (
    <li id={item.id} className="border-line bg-surface-1 min-w-0 rounded-lg border">
      <details className="group" onToggle={(e) => e.currentTarget.open && void load()}>
        <summary className="flex cursor-pointer list-none items-start gap-3 p-4 [&::-webkit-details-marker]:hidden">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge>{TYPE_LABEL[item.type]}</Badge>
              <Badge>Difficulty {item.difficulty}/5</Badge>
              {lesson && <Badge>{lesson.title}</Badge>}
              <Badge>
                {seen ? <Check size={12} aria-hidden /> : <Circle size={12} aria-hidden />}
                {seen ? "Seen" : "Unseen"}
              </Badge>
            </div>
            <Html html={item.stemHtml} className="text-ink mt-2 text-sm" />
          </div>
          <ChevronDown size={16} className="text-ink-muted mt-1 shrink-0 group-open:rotate-180" aria-hidden />
        </summary>
        <div className="border-line grid gap-3 border-t p-4">
          {failed && (
            <p className="m-0 text-sm">
              Could not load this question.{" "}
              <Button variant="secondary" size="sm" onClick={() => void load()}>
                Try again
              </Button>
            </p>
          )}
          {!question && !failed && <Skeleton className="h-24" />}
          {question &&
            (answers ? (
              <Correction question={question} answer="reading" />
            ) : (
              <>
                <ol className="m-0 grid list-none gap-2 p-0">
                  {question.options.map((o) => (
                    <li key={o.id} className="border-line flex gap-3 rounded-md border px-3 py-2 text-sm">
                      <span className="text-ink-muted font-mono text-xs uppercase">{o.id}</span>
                      <Html html={o.html} className="min-w-0" />
                    </li>
                  ))}
                </ol>
                <div>
                  <Button variant="secondary" size="sm" onClick={() => setAnswers(true)}>
                    Show answer and explanations
                  </Button>
                </div>
              </>
            ))}
          {lesson && (
            <p className="m-0 text-sm">
              <Link href={`${lesson.href}#lesson`}>Read the lesson</Link>
            </p>
          )}
        </div>
      </details>
    </li>
  );
}

export function BankBrowser({
  items,
  modules,
  areas,
}: {
  items: BankItem[];
  modules: PracticeModule[];
  areas: Area[];
}) {
  const query = useSyncExternalStore(subscribe, search, () => "");
  const filter = parseBankSearch(query);
  const { history } = usePractice();
  const [paged, setPaged] = useState({ query: "", count: PAGE });
  // a new filter starts again from the first page
  const count = paged.query === query ? paged.count : PAGE;
  const byId = new Map(modules.map((m) => [m.id, m]));

  function set(next: BankFilter) {
    window.history.replaceState(null, "", `${window.location.pathname}${bankSearch(next)}`);
    window.dispatchEvent(new Event(URL_EVENT));
  }
  const field = (key: keyof BankFilter) => (value: string | undefined) => set({ ...filter, [key]: value });

  const shown = items.filter((q) => matchesBank(q, filter, history));
  const unique = <T,>(values: T[]) => [...new Set(values)];
  const inTrack = items.filter((q) => !filter.track || q.track === filter.track);
  const inScope = inTrack.filter(
    (q) => (!filter.area || q.area === filter.area) && (!filter.module || q.moduleId === filter.module),
  );
  const asOptions = (values: string[], label: (v: string) => string) =>
    values.map((v) => ({ value: v, label: label(v) }));

  // the practice engine can start from the filters it understands
  const practise = new URLSearchParams({ mode: "drill" });
  if (filter.module) practise.set("module", filter.module);

  return (
    <div className="grid max-w-4xl gap-4">
      <form
        aria-label="Filter questions"
        className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
        onSubmit={(e) => e.preventDefault()}
      >
        <SelectField
          label="Track"
          all="All tracks"
          value={filter.track}
          onChange={(v) => set({ ...filter, track: v, area: undefined, module: undefined, tag: undefined })}
          options={asOptions(
            unique(items.map((q) => q.track)),
            (v) => TRACK_LABEL[v as QuestionMeta["track"]],
          )}
        />
        <SelectField
          label="Level"
          all="All levels"
          value={filter.level}
          onChange={field("level")}
          options={asOptions(unique(inTrack.map((q) => String(q.level))).sort(), (v) => `Level ${v}`)}
        />
        <SelectField
          label="Area"
          all="All areas"
          value={filter.area}
          onChange={(v) => set({ ...filter, area: v, module: undefined, tag: undefined })}
          options={asOptions(
            unique(inTrack.map((q) => q.area)),
            (v) => areas.find((a) => a.id === v)?.title ?? v,
          )}
        />
        <SelectField
          label="Module"
          all="All modules"
          value={filter.module}
          onChange={(v) => set({ ...filter, module: v, tag: undefined })}
          options={asOptions(
            unique(inTrack.filter((q) => !filter.area || q.area === filter.area).map((q) => q.moduleId)),
            (v) => byId.get(v)?.title ?? v,
          )}
        />
        <SelectField
          label="Topic"
          all="All topics"
          value={filter.tag}
          onChange={field("tag")}
          options={asOptions(unique(inScope.flatMap((q) => q.tags)).sort(), (v) => v.replace(/-/g, " "))}
        />
        <SelectField
          label="Difficulty"
          all="Any difficulty"
          value={filter.difficulty}
          onChange={field("difficulty")}
          options={asOptions(["1", "2", "3", "4", "5"], (v) => `${v} of 5`)}
        />
        <SelectField
          label="Type"
          all="All types"
          value={filter.type}
          onChange={field("type")}
          options={asOptions(
            ["single", "multi", "ordering"],
            (v) => TYPE_LABEL[v as keyof typeof TYPE_LABEL],
          )}
        />
        <SelectField
          label="Seen"
          all="Seen and unseen"
          value={filter.seen}
          onChange={field("seen")}
          options={[
            { value: "unseen", label: "Not answered yet" },
            { value: "seen", label: "Answered before" },
          ]}
        />
      </form>
      <div className="flex flex-wrap items-center gap-3">
        <p role="status" className="text-ink-secondary m-0 text-sm">
          {shown.length} of {items.length} questions
        </p>
        {Object.keys(filter).length > 0 && (
          <Button variant="ghost" size="sm" onClick={() => set({})}>
            Clear filters
          </Button>
        )}
        <Button asChild variant="secondary" size="sm" className="ml-auto">
          <Link href={`/practice/mcq?${practise}`} className="no-underline">
            {filter.module ? "Practise this module" : "Start a session"} <ArrowRight size={14} aria-hidden />
          </Link>
        </Button>
      </div>
      {shown.length === 0 ? (
        <EmptyState title="No question matches">Remove a filter to see more questions.</EmptyState>
      ) : (
        <ol className="m-0 grid list-none gap-3 p-0">
          {shown.slice(0, count).map((q) => (
            <Row key={q.id} item={q} module={byId.get(q.moduleId)} seen={!!history.stats[q.id]} />
          ))}
        </ol>
      )}
      {shown.length > count && (
        <div>
          <Button variant="secondary" onClick={() => setPaged({ query, count: count + PAGE })}>
            Show {Math.min(PAGE, shown.length - count)} more
          </Button>
        </div>
      )}
    </div>
  );
}
