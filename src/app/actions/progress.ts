"use server";
import { z } from "zod";
import { getServerSupabase } from "@/lib/supabase/server";

export type ActionResult<T = null> =
  { ok: true; data: T } | { ok: false; reason: "guest" | "invalid" | "error"; message?: string };

const contentId = z
  .string()
  .regex(/^[a-z0-9][a-z0-9.-]*$/)
  .max(200);

async function authed() {
  const supabase = await getServerSupabase();
  if (!supabase) return null;
  const { data } = await supabase.auth.getUser();
  return data.user ? { supabase, user: data.user } : null;
}

const ModuleProgressInput = z.object({
  moduleId: contentId,
  status: z.enum(["not_started", "in_progress", "completed"]),
  progressPct: z.number().int().min(0).max(100),
});

export async function saveModuleProgress(input: z.infer<typeof ModuleProgressInput>): Promise<ActionResult> {
  const parsed = ModuleProgressInput.safeParse(input);
  if (!parsed.success) return { ok: false, reason: "invalid" };
  const ctx = await authed();
  if (!ctx) return { ok: false, reason: "guest" };
  const { error } = await ctx.supabase.from("module_progress").upsert({
    user_id: ctx.user.id,
    module_id: parsed.data.moduleId,
    status: parsed.data.status,
    progress_pct: parsed.data.progressPct,
    updated_at: new Date().toISOString(),
  });
  return error ? { ok: false, reason: "error", message: error.message } : { ok: true, data: null };
}

const AttemptInput = z.object({
  // ids come from the client, so a retried upload cannot create a second copy
  id: z.string().uuid(),
  maxScore: z.number().int().nonnegative(),
  mode: z.enum(["learn", "timed", "drill", "mixed", "weak-spots", "module"]),
  track: z.enum(["foundations", "data-scientist", "data-engineer"]).optional(),
  startedAt: z.string().datetime(),
  finishedAt: z.string().datetime(),
  responses: z
    .array(
      z.object({
        id: z.string().uuid(),
        questionId: contentId,
        selected: z.union([
          z.object({ selected: z.array(z.string().max(1)).max(8) }),
          z.object({ order: z.array(z.string().max(1)).max(8) }),
        ]),
        correct: z.boolean(),
        partial: z.number().min(0).max(1),
        timeMs: z.number().int().nonnegative().optional(),
        points: z.number().int().nonnegative(),
      }),
    )
    .min(1)
    .max(200),
});

export async function recordAttempt(
  input: z.infer<typeof AttemptInput>,
): Promise<ActionResult<{ attemptId: string }>> {
  const parsed = AttemptInput.safeParse(input);
  if (!parsed.success) return { ok: false, reason: "invalid" };
  const ctx = await authed();
  if (!ctx) return { ok: false, reason: "guest" };
  const { responses, ...a } = parsed.data;
  const score = responses.reduce((s, r) => s + r.points, 0);
  const { error } = await ctx.supabase.from("quiz_attempts").upsert(
    {
      id: a.id,
      user_id: ctx.user.id,
      mode: a.mode,
      track: a.track ?? null,
      score,
      max_score: a.maxScore,
      started_at: a.startedAt,
      finished_at: a.finishedAt,
    },
    { onConflict: "id", ignoreDuplicates: true },
  );
  if (error) return { ok: false, reason: "error", message: error.message };
  const { error: rErr } = await ctx.supabase.from("question_responses").upsert(
    responses.map((r) => ({
      id: r.id,
      attempt_id: a.id,
      user_id: ctx.user.id,
      question_id: r.questionId,
      selected: r.selected,
      correct: r.correct,
      partial: r.partial,
      time_ms: r.timeMs ?? null,
      points: r.points,
    })),
    { onConflict: "id", ignoreDuplicates: true },
  );
  return rErr
    ? { ok: false, reason: "error", message: rErr.message }
    : { ok: true, data: { attemptId: a.id } };
}

const timestamp = z.string().datetime({ offset: true });
const PracticeStateInput = z.object({
  srs: z
    .array(
      z.object({
        itemId: contentId,
        ease: z.number().min(1.3).max(10),
        intervalDays: z.number().int().min(0).max(36500),
        repetitions: z.number().int().min(0).max(10000),
        dueAt: timestamp,
        lastReviewedAt: timestamp,
      }),
    )
    .max(500),
  mastery: z
    .array(
      z.object({
        tag: z.string().min(1).max(100),
        rating: z.number().min(0).max(4000),
        attempts: z.number().int().min(0).max(1_000_000),
        updatedAt: timestamp,
      }),
    )
    .max(500),
});

export async function savePracticeState(input: z.infer<typeof PracticeStateInput>): Promise<ActionResult> {
  const parsed = PracticeStateInput.safeParse(input);
  if (!parsed.success) return { ok: false, reason: "invalid" };
  const ctx = await authed();
  if (!ctx) return { ok: false, reason: "guest" };
  const user_id = ctx.user.id;
  const { srs, mastery } = parsed.data;
  if (srs.length) {
    const { error } = await ctx.supabase.from("srs_cards").upsert(
      srs.map((c) => ({
        user_id,
        item_id: c.itemId,
        ease: c.ease,
        interval_days: c.intervalDays,
        repetitions: c.repetitions,
        due_at: c.dueAt,
        last_reviewed_at: c.lastReviewedAt,
      })),
    );
    if (error) return { ok: false, reason: "error", message: error.message };
  }
  if (mastery.length) {
    const { error } = await ctx.supabase.from("topic_mastery").upsert(
      mastery.map((m) => ({
        user_id,
        tag: m.tag,
        rating: m.rating,
        attempts: m.attempts,
        updated_at: m.updatedAt,
      })),
    );
    if (error) return { ok: false, reason: "error", message: error.message };
  }
  return { ok: true, data: null };
}

export interface RemotePracticeState {
  userId: string;
  srs: {
    itemId: string;
    ease: number;
    intervalDays: number;
    repetitions: number;
    dueAt: string;
    lastReviewedAt: string;
  }[];
  mastery: { tag: string; rating: number; attempts: number; updatedAt: string }[];
  /** Newest first, for per-question tallies. */
  responses: { questionId: string; partial: number; at: string }[];
}

export async function loadPracticeState(): Promise<ActionResult<RemotePracticeState>> {
  const ctx = await authed();
  if (!ctx) return { ok: false, reason: "guest" };
  const [srs, mastery, responses] = await Promise.all([
    ctx.supabase.from("srs_cards").select("item_id,ease,interval_days,repetitions,due_at,last_reviewed_at"),
    ctx.supabase.from("topic_mastery").select("tag,rating,attempts,updated_at"),
    ctx.supabase
      .from("question_responses")
      .select("question_id,partial,created_at")
      .order("created_at", { ascending: false })
      .limit(5000),
  ]);
  const error = srs.error ?? mastery.error ?? responses.error;
  if (error) return { ok: false, reason: "error", message: error.message };
  // the database returns offsets such as +00:00; local records use the Z form, which sorts as text
  const iso = (t: string | null) => new Date(t ?? 0).toISOString();
  return {
    ok: true,
    data: {
      userId: ctx.user.id,
      srs: (srs.data ?? []).map((c) => ({
        itemId: c.item_id,
        ease: c.ease,
        intervalDays: c.interval_days,
        repetitions: c.repetitions,
        dueAt: iso(c.due_at),
        lastReviewedAt: iso(c.last_reviewed_at),
      })),
      mastery: (mastery.data ?? []).map((m) => ({
        tag: m.tag,
        rating: m.rating,
        attempts: m.attempts,
        updatedAt: iso(m.updated_at),
      })),
      responses: (responses.data ?? []).map((r) => ({
        questionId: r.question_id,
        partial: r.partial,
        at: iso(r.created_at),
      })),
    },
  };
}

const FlagInput = z.object({
  itemId: contentId,
  reason: z.enum(["wrong-answer", "unclear", "typo", "outdated", "other"]),
  note: z.string().max(2000).optional(),
});

export async function flagContent(input: z.infer<typeof FlagInput>): Promise<ActionResult> {
  const parsed = FlagInput.safeParse(input);
  if (!parsed.success) return { ok: false, reason: "invalid" };
  const ctx = await authed();
  if (!ctx) return { ok: false, reason: "guest" };
  const { error } = await ctx.supabase.from("content_flags").insert({
    user_id: ctx.user.id,
    item_id: parsed.data.itemId,
    reason: parsed.data.reason,
    note: parsed.data.note ?? null,
  });
  return error ? { ok: false, reason: "error", message: error.message } : { ok: true, data: null };
}

/** Everything the dashboard needs for a signed-in user. */
export async function loadRemoteProgress(): Promise<
  ActionResult<{
    userId: string;
    modules: { moduleId: string; status: string; progressPct: number; updatedAt: string }[];
  }>
> {
  const ctx = await authed();
  if (!ctx) return { ok: false, reason: "guest" };
  const { data, error } = await ctx.supabase
    .from("module_progress")
    .select("module_id,status,progress_pct,updated_at");
  if (error) return { ok: false, reason: "error", message: error.message };
  return {
    ok: true,
    data: {
      userId: ctx.user.id,
      modules: (data ?? []).map((r) => ({
        moduleId: r.module_id,
        status: r.status,
        progressPct: r.progress_pct,
        updatedAt: new Date(r.updated_at).toISOString(),
      })),
    },
  };
}

const StepInput = z.object({
  answer: z
    .union([
      z.object({ text: z.string().max(20_000) }),
      z.object({ selected: z.array(z.string().max(1)).max(8) }),
      z.object({ value: z.number().finite() }),
    ])
    .optional(),
  hintsShown: z.number().int().min(0).max(20),
  submitted: z.boolean(),
  autoScore: z.number().min(0).max(1).optional(),
  met: z.array(z.string().max(40)).max(40).optional(),
});
const CaseInput = z.object({
  caseId: contentId,
  status: z.enum(["draft", "submitted"]),
  updatedAt: timestamp,
  steps: z.record(z.string().max(40), StepInput).refine((r) => Object.keys(r).length <= 30),
});
export type CaseSubmission = z.infer<typeof CaseInput>;

export async function saveCaseSubmission(input: CaseSubmission): Promise<ActionResult> {
  const parsed = CaseInput.safeParse(input);
  if (!parsed.success) return { ok: false, reason: "invalid" };
  const ctx = await authed();
  if (!ctx) return { ok: false, reason: "guest" };
  const { caseId, status, updatedAt, steps } = parsed.data;
  const { error } = await ctx.supabase.from("case_submissions").upsert(
    {
      user_id: ctx.user.id,
      case_id: caseId,
      answers: steps,
      // the rubric items the learner ticked, also readable on their own
      self_scores: Object.fromEntries(Object.entries(steps).map(([id, v]) => [id, v.met ?? []])),
      status,
      updated_at: updatedAt,
    },
    { onConflict: "user_id,case_id" },
  );
  return error ? { ok: false, reason: "error", message: error.message } : { ok: true, data: null };
}

export async function loadCaseSubmissions(): Promise<
  ActionResult<{ userId: string; cases: CaseSubmission[] }>
> {
  const ctx = await authed();
  if (!ctx) return { ok: false, reason: "guest" };
  const { data, error } = await ctx.supabase
    .from("case_submissions")
    .select("case_id,answers,status,updated_at");
  if (error) return { ok: false, reason: "error", message: error.message };
  // rows are validated like any other input before they reach the browser
  const cases = (data ?? []).flatMap((r) => {
    const row = CaseInput.safeParse({
      caseId: r.case_id,
      status: r.status,
      updatedAt: new Date(r.updated_at).toISOString(),
      steps: r.answers,
    });
    return row.success ? [row.data] : [];
  });
  return { ok: true, data: { userId: ctx.user.id, cases } };
}
