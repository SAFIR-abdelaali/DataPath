// The data a kit scene is made of: controls, and a pure `view` function from control values to
// panels, readouts and a sentence. Keeping the view pure lets tests walk every control value.

export type Tone = "plain" | "a" | "b" | "c" | "d" | "e" | "good" | "bad" | "muted";

export type Control =
  | {
      type: "num";
      key: string;
      label: string;
      min: number;
      max: number;
      step: number;
      init: number;
      format: (v: number) => string;
    }
  | { type: "flag"; key: string; label: string; init: boolean }
  | { type: "pick"; key: string; label: string; options: string[]; init: string }
  | { type: "steps"; key: string; label: string; names: string[] };

export type Values = Record<string, number | boolean | string>;

export interface State {
  /** value of a number or step control */
  n(key: string): number;
  /** whether a flag is on */
  on(key: string): boolean;
  /** value of a pick control */
  s(key: string): string;
}

export interface FlowNode {
  id: string;
  label: string;
  sub?: string;
  /** column and row on a loose grid; fractions are allowed */
  x: number;
  y: number;
  tone?: Tone;
}

export interface FlowEdge {
  from: string;
  to: string;
  label?: string;
  tone?: Tone;
  dashed?: boolean;
}

export interface Series {
  name: string;
  pts: [number, number][];
  tone: Tone;
  dashed?: boolean;
}

export interface Dot {
  x: number;
  y: number;
  tone?: Tone;
  shape?: "circle" | "square" | "cross";
  label?: string;
}

export type Panel =
  | { kind: "flow"; title?: string; nodes: FlowNode[]; edges: FlowEdge[] }
  | {
      kind: "bars";
      title?: string;
      items: { label: string; value: number; text?: string; tone?: Tone }[];
      max?: number;
    }
  | { kind: "table"; title?: string; head: string[]; rows: { cells: (string | number)[]; tone?: Tone }[] }
  | {
      kind: "lines";
      title?: string;
      x: string;
      y: string;
      series: Series[];
      marker?: { x: number; label: string };
      yMin?: number;
      yMax?: number;
    }
  | {
      kind: "scatter";
      title?: string;
      x: string;
      y: string;
      dots: Dot[];
      segments?: { from: [number, number]; to: [number, number]; tone?: Tone; dashed?: boolean }[];
      domain: [number, number, number, number];
    }
  | {
      kind: "cells";
      title?: string;
      rows: { label: string; cells: { text: string; tone?: Tone; level?: number }[] }[];
    };

export interface View {
  panels: Panel[];
  stats: [string, string | number][];
  note: string;
}

export interface SceneConfig {
  controls: Control[];
  view: (state: State) => View;
}

// ---------- control builders ----------
export const num = (
  key: string,
  label: string,
  min: number,
  max: number,
  init: number,
  step = 1,
  format: (v: number) => string = (v) => String(v),
): Control => ({ type: "num", key, label, min, max, step, init, format });

export const flag = (key: string, label: string, init = false): Control => ({
  type: "flag",
  key,
  label,
  init,
});

export const pick = (key: string, label: string, options: string[], init = options[0]!): Control => ({
  type: "pick",
  key,
  label,
  options,
  init,
});

/** A sequence the reader walks through; the value is the index of the current step. */
export const steps = (key: string, label: string, names: string[]): Control => ({
  type: "steps",
  key,
  label,
  names,
});

export const initialValues = (controls: Control[]): Values =>
  Object.fromEntries(controls.map((c) => [c.key, c.type === "steps" ? 0 : c.init]));

export function stateOf(values: Values): State {
  const read = (key: string) => {
    const v = values[key];
    if (v === undefined) throw new Error(`unknown control ${key}`);
    return v;
  };
  return {
    n: (key) => Number(read(key)),
    on: (key) => read(key) === true,
    s: (key) => String(read(key)),
  };
}

// ---------- small helpers shared by scenes ----------
export const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
export const round = (v: number, digits = 0) => Number(v.toFixed(digits));
export const pct = (v: number, digits = 0) => `${(v * 100).toFixed(digits)}%`;
export const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
export const mean = (xs: number[]) => (xs.length ? sum(xs) / xs.length : 0);
export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
export const fmt = (v: number) => v.toLocaleString("en-US", { maximumFractionDigits: 2 });
/** Sampled curve of f over [from, to]. */
export const curve = (f: (x: number) => number, from: number, to: number, n = 60): [number, number][] =>
  range(n + 1).map((i) => {
    const x = from + ((to - from) * i) / n;
    return [round(x, 4), round(f(x), 4)];
  });
/** Repeatable pseudo-random numbers in [0, 1). */
export function random(seed: number) {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}
