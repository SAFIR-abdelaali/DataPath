// The shareable result, carried entirely in the URL. Pure, so the page, the card and the
// results screen agree on one format. Values are not verified: it is a picture, not a record.
import { z } from "zod";
import { MODES, type Mode } from "./select";

export const MODE_LABEL: Record<Mode, string> = {
  learn: "Learn",
  timed: "Timed interview sim",
  drill: "Topic drill",
  mixed: "Mixed review",
  "weak-spots": "Weak spots",
  module: "Module quiz",
};

const ShareResult = z
  .object({
    score: z.coerce.number().int().min(0).max(100),
    correct: z.coerce.number().int().min(0).max(500),
    total: z.coerce.number().int().min(1).max(500),
    points: z.coerce.number().int().min(0).max(1_000_000),
    mode: z.enum(MODES),
    track: z.enum(["foundations", "data-scientist", "data-engineer", "all"]),
  })
  .refine((r) => r.correct <= r.total);
export type ShareResult = z.infer<typeof ShareResult>;

export function parseShare(params: Record<string, string | string[] | undefined>): ShareResult | null {
  const parsed = ShareResult.safeParse(params);
  return parsed.success ? parsed.data : null;
}

export const shareQuery = (r: ShareResult) =>
  new URLSearchParams(Object.entries(r).map(([k, v]) => [k, String(v)])).toString();

export const TRACK_LABEL: Record<ShareResult["track"], string> = {
  foundations: "Shared Foundations",
  "data-scientist": "Data Scientist",
  "data-engineer": "Data Engineer",
  all: "All tracks",
};
