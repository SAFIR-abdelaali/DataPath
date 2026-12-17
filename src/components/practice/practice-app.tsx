"use client";
import { useMemo, useState, useSyncExternalStore } from "react";
import { toast } from "sonner";
import { present, seededRng, type PracticeQuestion, type QuestionMeta } from "@/lib/practice/question";
import { selectQuestions, type Mode } from "@/lib/practice/select";
import { startSession, type SessionState } from "@/lib/practice/session";
import type { PracticeModule } from "@/lib/content/practice";
import { PageHeader } from "@/components/layout/page-header";
import { Results } from "./results";
import { SessionView } from "./session-view";
import { configFromSearch, Setup, type Area, type Config } from "./setup";

const noSubscribe = () => () => {};
/** The query string, read after hydration so the static page renders the same for everyone. */
const useSearch = () =>
  useSyncExternalStore(
    noSubscribe,
    () => window.location.search,
    () => "",
  );

function uuid(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  // randomUUID needs a secure context; getRandomValues does not
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6]! & 0x0f) | 0x40;
  b[8] = (b[8]! & 0x3f) | 0x80;
  const hex = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
  return hex.replace(/^(.{8})(.{4})(.{4})(.{4})/, "$1-$2-$3-$4-");
}

async function loadQuestions(ids: string[], index: QuestionMeta[]): Promise<PracticeQuestion[]> {
  const wanted = new Set(ids);
  const moduleIds = [...new Set(index.filter((q) => wanted.has(q.id)).map((q) => q.moduleId))];
  const files = await Promise.all(
    moduleIds.map(async (id) => {
      const res = await fetch(`/practice/data/${id}`);
      if (!res.ok) throw new Error(`questions for ${id}: ${res.status}`);
      return (await res.json()) as PracticeQuestion[];
    }),
  );
  const byId = new Map(files.flat().map((q) => [q.id, q]));
  const rng = seededRng(Date.now());
  return ids.flatMap((id) => {
    const q = byId.get(id);
    return q ? [present(q, rng)] : [];
  });
}

type View =
  | { name: "setup" }
  | { name: "session"; session: SessionState; key: string }
  | { name: "results"; session: SessionState };

export function PracticeApp({
  index,
  modules,
  areas,
}: {
  index: QuestionMeta[];
  modules: PracticeModule[];
  areas: Area[];
}) {
  const search = useSearch();
  const [view, setView] = useState<View>({ name: "setup" });
  const [busy, setBusy] = useState(false);
  const [timeFactor, setTimeFactor] = useState(1);
  const byId = useMemo(() => new Map(modules.map((m) => [m.id, m])), [modules]);

  async function begin(mode: Mode, ids: string[], factor: number) {
    setBusy(true);
    try {
      const questions = await loadQuestions(ids, index);
      setTimeFactor(factor);
      setView({ name: "session", key: uuid(), session: startSession(mode, questions, Date.now(), factor) });
      window.scrollTo({ top: 0 });
    } catch {
      toast.error("Could not load the questions. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  async function start(config: Config) {
    const ids = selectQuestions({ ...config, pool: index, rng: seededRng(Date.now()) });
    await begin(config.mode, ids, config.timeFactor);
  }

  if (view.name === "session") {
    return (
      <SessionView
        key={view.key}
        initial={view.session}
        modules={byId}
        onDone={(session) => setView({ name: "results", session })}
      />
    );
  }
  if (view.name === "results") {
    return (
      <Results
        state={view.session}
        modules={byId}
        onRetry={(ids) => void begin("learn", ids, timeFactor)}
        onAgain={() => setView({ name: "setup" })}
      />
    );
  }
  return (
    <>
      <PageHeader eyebrow="Practice" title="Practice questions">
        Pick a mode, answer, and see why every option is right or wrong.
      </PageHeader>
      <Setup
        key={search}
        index={index}
        modules={modules}
        areas={areas}
        initial={configFromSearch(search, modules)}
        busy={busy}
        onStart={(config) => void start(config)}
      />
    </>
  );
}
