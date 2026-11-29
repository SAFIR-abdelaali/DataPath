import { describe, expect, it } from "vitest";
import { mathProblems } from "../../scripts/check-math";

describe("math check", () => {
  it("accepts well-formed math, code and escaped dollars", () => {
    expect(mathProblems(String.raw`Slope $\beta_1 = 1.4$ and cost \$15 vs \$240. ` + "`$PATH`")).toEqual([]);
    expect(mathProblems("$$\n\\sum_i (y_i - \\hat y_i)^2\n$$")).toEqual([]);
  });
  it("flags currency that would swallow prose", () => {
    expect(mathProblems("It costs **$15** per customer and is worth **$240** later.")).not.toEqual([]);
    expect(mathProblems("ad spend (in $k)")).not.toEqual([]);
  });
  it("flags LaTeX that KaTeX cannot parse", () => {
    expect(mathProblems(String.raw`$\frac{1}{$`)).not.toEqual([]);
  });
});
