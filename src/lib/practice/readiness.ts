import { masteryFraction } from "./scoring";

export interface ReadinessInput {
  /** Modules in the track (including the foundations it depends on), with levels. */
  modules: { id: string; level: number }[];
  completed: Set<string>;
  /** Mastery ratings for the tags that belong to this track. Missing tags count as unrated. */
  tagRatings: Map<string, number>;
  trackTags: string[];
  /** Days since the learner was last active. */
  daysSinceActive: number;
}

/**
 * Interview readiness in [0, 100]:
 *   coverage (40%): completed modules weighted by level (level L has weight L + 1),
 *   mastery  (60%): mean mastery over the track's tags (unrated tags count as 0),
 *   × recency: 1.0 within 14 days, decaying linearly to 0.7 at 60+ days.
 */
export function readiness({
  modules,
  completed,
  tagRatings,
  trackTags,
  daysSinceActive,
}: ReadinessInput): number {
  const weight = (l: number) => l + 1;
  const total = modules.reduce((s, m) => s + weight(m.level), 0);
  const done = modules.filter((m) => completed.has(m.id)).reduce((s, m) => s + weight(m.level), 0);
  const coverage = total ? done / total : 0;
  const mastery = trackTags.length
    ? trackTags.reduce((s, t) => s + (tagRatings.has(t) ? masteryFraction(tagRatings.get(t)!) : 0), 0) /
      trackTags.length
    : 0;
  const recency = daysSinceActive <= 14 ? 1 : Math.max(0.7, 1 - (0.3 * (daysSinceActive - 14)) / 46);
  return Math.round(100 * (0.4 * coverage + 0.6 * mastery) * recency);
}
