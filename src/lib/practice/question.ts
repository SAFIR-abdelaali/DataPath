// The shapes the practice engine works with, and presentation shuffling. Pure.
import type { Mcq } from "@content/schema";
import type { Gradable } from "./types";

export type TrackId = "foundations" | "data-scientist" | "data-engineer";

/** What is needed to choose questions, without their text. */
export interface QuestionMeta {
  id: string;
  moduleId: string;
  track: TrackId;
  area: string;
  level: number;
  type: Mcq["type"];
  difficulty: number;
  tags: string[];
  estimatedSeconds: number;
}

export interface PracticeOption {
  id: string;
  isCorrect: boolean;
  html: string;
  explanationHtml: string;
}

/** A question with its text pre-rendered to HTML at build time. */
export interface PracticeQuestion extends QuestionMeta, Gradable {
  stemHtml: string;
  explanationHtml: string;
  options: PracticeOption[];
}

export type Rng = () => number;

/** Mulberry32: small, seedable, good enough for shuffling. */
export function seededRng(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(items: readonly T[], rng: Rng): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

/**
 * Shuffles the options for one sitting, so position never gives the answer away.
 * An ordering question is never presented already in its correct order.
 */
export function present<Q extends Gradable & { options: { id: string }[] }>(question: Q, rng: Rng): Q {
  const options = shuffle(question.options, rng) as Q["options"];
  const order = question.correctOrder;
  if (question.type === "ordering" && order && options.every((o, i) => o.id === order[i])) {
    options.push(options.shift()!);
  }
  return { ...question, options };
}
