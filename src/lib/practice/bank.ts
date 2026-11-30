// Filters of the question bank, kept in the URL so a view can be bookmarked or shared. Pure.
import type { PracticeHistory } from "./history";
import type { QuestionMeta } from "./question";

export const BANK_KEYS = ["track", "level", "area", "module", "tag", "difficulty", "type", "seen"] as const;
export type BankKey = (typeof BANK_KEYS)[number];
export type BankFilter = Partial<Record<BankKey, string>>;

export function parseBankSearch(search: string): BankFilter {
  const params = new URLSearchParams(search);
  const out: BankFilter = {};
  for (const key of BANK_KEYS) {
    const value = params.get(key);
    if (value) out[key] = value;
  }
  return out;
}

export function bankSearch(filter: BankFilter): string {
  const params = new URLSearchParams();
  for (const key of BANK_KEYS) if (filter[key]) params.set(key, filter[key]);
  const text = params.toString();
  return text ? `?${text}` : "";
}

export function matchesBank(q: QuestionMeta, f: BankFilter, history: PracticeHistory): boolean {
  return (
    (!f.track || q.track === f.track) &&
    (!f.level || String(q.level) === f.level) &&
    (!f.area || q.area === f.area) &&
    (!f.module || q.moduleId === f.module) &&
    (!f.tag || q.tags.includes(f.tag)) &&
    (!f.difficulty || String(q.difficulty) === f.difficulty) &&
    (!f.type || q.type === f.type) &&
    (!f.seen || (f.seen === "seen") === !!history.stats[q.id])
  );
}
