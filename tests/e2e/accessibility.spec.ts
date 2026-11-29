import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const PAGES = [
  "/",
  "/tracks/data-scientist",
  "/foundations",
  "/data-scientist/level-1/ml.linear-regression",
  "/data-scientist/level-3/dl.transformers",
  "/data-engineer/level-1/spark.distributed-basics",
  "/practice",
  "/practice/mcq",
  "/practice/mcq/bank",
  "/practice/share?score=88&correct=7&total=8&points=190&mode=module&track=data-scientist",
  "/practice/cases",
  "/practice/cases/case.ds.churn-model-choice",
  "/dashboard",
  "/roadmap",
  "/search",
  "/about",
  "/login",
  "/design",
];

/** Scrolls through the page so lazy scenes mount before they are audited. */
async function mountScenes(page: Page) {
  const scenes = page.locator(".scene-wrap");
  for (let i = 0; i < (await scenes.count()); i++) {
    await scenes.nth(i).scrollIntoViewIfNeeded();
    await expect(scenes.nth(i).locator("figure")).toBeVisible({ timeout: 15_000 });
  }
  await page.evaluate(() => window.scrollTo(0, 0));
}

for (const theme of ["dark", "light"] as const) {
  test.describe(`${theme} theme`, () => {
    // reduced motion: no mid-transition frames to confuse the contrast check
    test.use({ colorScheme: theme, contextOptions: { reducedMotion: "reduce" } });

    for (const path of PAGES) {
      test(`${path} has no serious accessibility violations`, async ({ page }) => {
        await page.goto(path, { waitUntil: "networkidle" });
        await mountScenes(page);
        const { violations } = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
          .exclude(".katex") // KaTeX ships its own MathML for assistive technology
          .analyze();
        const serious = violations
          .filter((v) => v.impact === "serious" || v.impact === "critical")
          .map((v) => ({
            id: v.id,
            help: v.help,
            nodes: v.nodes
              .slice(0, 4)
              .map((n) => `${n.target.join(" ")} :: ${n.failureSummary?.slice(0, 160)}`),
          }));
        expect(serious).toEqual([]);
      });
    }
  });
}
