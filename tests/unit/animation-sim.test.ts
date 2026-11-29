import { describe, expect, it } from "vitest";
import {
  biasVariance,
  descend,
  emptyPipeline,
  joinRows,
  polyFit,
  shuffle,
  stepPipeline,
  throughput,
  type Row,
} from "@/animations/lib/sim";

describe("pipeline", () => {
  const run = (arrivalRate: number, capacity: number, badShare = 0) => {
    let s = emptyPipeline;
    for (let i = 0; i < 100; i++) s = stepPipeline(s, { arrivalRate, capacity, badShare }, 0.1);
    return s;
  };
  it("keeps the queue empty while capacity covers arrivals", () => {
    expect(run(5, 8).queue).toBeCloseTo(0);
  });
  it("grows a queue at the rate of the shortfall, and throughput equals capacity", () => {
    const s = run(10, 6);
    expect(s.queue).toBeCloseTo(40);
    expect(throughput(s, { arrivalRate: 10, capacity: 6, badShare: 0 })).toBe(6);
  });
  it("conserves records across queue, served and dead-letter", () => {
    const s = run(10, 6, 0.1);
    expect(s.queue + s.served + s.deadLettered).toBeCloseTo(100);
    expect(s.deadLettered).toBeCloseTo(6);
  });
});

describe("shuffle", () => {
  it("sends every record exactly once, and equal keys to one partition", () => {
    const s = shuffle({ partitions: 4, hotShare: 0.4, combine: false });
    expect(s.sent).toHaveLength(60);
    expect(s.received.reduce((a, b) => a + b, 0)).toBe(60);
    for (const key of new Set(s.sent.map((r) => r.key)))
      expect(new Set(s.sent.filter((r) => r.key === key).map((r) => r.to)).size).toBe(1);
  });
  it("skews with a hot key, and a map-side combine moves far fewer records", () => {
    const hot = shuffle({ partitions: 4, hotShare: 0.8, combine: false });
    const combined = shuffle({ partitions: 4, hotShare: 0.8, combine: true });
    expect(hot.skew).toBeGreaterThan(2);
    expect(combined.sent.length).toBeLessThan(hot.sent.length / 2);
    expect(combined.sent.reduce((a, r) => a + r.count, 0)).toBe(60);
  });
});

describe("joins", () => {
  const left: Row[] = [
    { key: 1, label: "a" },
    { key: 2, label: "b" },
    { key: 3, label: "c" },
  ];
  const right: Row[] = [
    { key: 1, label: "x" },
    { key: 1, label: "y" },
    { key: null, label: "z" },
    { key: 9, label: "w" },
  ];
  const size = (t: Parameters<typeof joinRows>[2]) => joinRows(left, right, t).length;
  it("produces the textbook row counts, including fan-out", () => {
    expect(size("inner")).toBe(2);
    expect(size("left")).toBe(4);
    expect(size("right")).toBe(4);
    expect(size("full")).toBe(6);
    expect(size("semi")).toBe(1);
    expect(size("anti")).toBe(2);
    expect(size("cross")).toBe(12);
  });
  it("never matches NULL keys, even with each other", () => {
    expect(joinRows([{ key: null, label: "n" }], [{ key: null, label: "m" }], "inner")).toHaveLength(0);
  });
});

describe("gradient descent", () => {
  it("converges with a modest rate and diverges with a large one", () => {
    expect(descend("bowl", [1.5, 1.5], 0.1, 0).status).toBe("converged");
    expect(descend("bowl", [1.5, 1.5], 1.1, 0).status).toBe("diverged");
  });
  it("ends in different minima from different starts on two valleys", () => {
    const a = descend("valleys", [-1.5, 0.5], 0.05, 0).path.at(-1)!;
    const b = descend("valleys", [1.5, 0.5], 0.05, 0).path.at(-1)!;
    expect(a[0]).toBeLessThan(-0.8);
    expect(b[0]).toBeGreaterThan(0.8);
  });
});

describe("bias and variance", () => {
  it("recovers a cubic exactly from noiseless points", () => {
    const xs = [0, 0.2, 0.4, 0.6, 0.8, 1];
    const f = (x: number) => 1 - 2 * x + 3 * x ** 3;
    expect(polyFit(xs, xs.map(f), 3)(0.5)).toBeCloseTo(f(0.5), 4);
  });
  it("trades bias for variance as degree rises, with a better middle", () => {
    const low = biasVariance(1, 0.15);
    const mid = biasVariance(4, 0.15);
    const high = biasVariance(12, 0.15);
    expect(low.bias2).toBeGreaterThan(mid.bias2);
    expect(high.variance).toBeGreaterThan(mid.variance);
    expect(mid.total).toBeLessThan(low.total);
    expect(mid.total).toBeLessThan(high.total);
  });
});
