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
  mode: z.enum(["learn", "timed", "drill", "mixed", "weak-spots", "module"]),
  track: z.enum(["foundations", "data-scientist", "data-engineer"]).optional(),
  startedAt: z.string().datetime(),
  finishedAt: z.string().datetime(),
  responses: z
    .array(
      z.object({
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
  const { data: attempt, error } = await ctx.supabase
    .from("quiz_attempts")
    .insert({
      user_id: ctx.user.id,
      mode: a.mode,
      track: a.track ?? null,
      score,
      started_at: a.startedAt,
      finished_at: a.finishedAt,
    })
    .select("id")
    .single();
  if (error || !attempt) return { ok: false, reason: "error", message: error?.message };
  const { error: rErr } = await ctx.supabase.from("question_responses").insert(
    responses.map((r) => ({
      attempt_id: attempt.id,
      user_id: ctx.user.id,
      question_id: r.questionId,
      selected: r.selected,
      correct: r.correct,
      partial: r.partial,
      time_ms: r.timeMs ?? null,
      points: r.points,
    })),
  );
  return rErr
    ? { ok: false, reason: "error", message: rErr.message }
    : { ok: true, data: { attemptId: attempt.id } };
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
  ActionResult<{ modules: { moduleId: string; status: string; progressPct: number; updatedAt: string }[] }>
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
      modules: (data ?? []).map((r) => ({
        moduleId: r.module_id,
        status: r.status,
        progressPct: r.progress_pct,
        updatedAt: r.updated_at,
      })),
    },
  };
}
