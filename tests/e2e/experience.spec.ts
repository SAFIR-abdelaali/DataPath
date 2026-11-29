// End-to-end checks of the Prompt 3 experience: theme, command palette, skill tree, module
// completion and unlocking, reduced motion, and the concept animations.
import { expect, test } from "@playwright/test";

test("theme toggle cycles and persists across reloads", async ({ page }) => {
  await page.goto("/");
  const toggle = page.getByRole("button", { name: /Switch to/ });
  await toggle.click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await toggle.click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

test("command palette finds a model and navigates with the keyboard", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await page.keyboard.press("Control+k");
  const input = page.getByPlaceholder(/Try:/);
  await expect(input).toBeFocused();
  await input.fill("lightgbm");
  await expect(page.getByRole("option").first()).toContainText("LightGBM");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/ml\.gradient-boosting/);
});

test("completing a prerequisite unlocks the next module in the skill tree", async ({ page }) => {
  await page.goto("/data-scientist/level-1/ml.linear-regression");
  await page.getByRole("button", { name: "Mark as complete" }).click();
  await expect(page.getByRole("button", { name: "Mark as not complete" })).toBeVisible();
  await page.goto("/tracks/data-scientist");
  await expect(page.getByRole("link", { name: /^Linear Regression\s*L1 · Completed/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /^Logistic Regression\s*L1 · Available/ })).toBeVisible();
});

test("a module can be reopened after completion", async ({ page }) => {
  await page.goto("/data-scientist/level-1/ml.knn");
  await page.getByRole("button", { name: "Mark as complete" }).click();
  await page.getByRole("button", { name: "Mark as not complete" }).click();
  await expect(page.getByRole("button", { name: "Mark as complete" })).toBeVisible();
});

test("skill tree offers an equivalent list view and area filter", async ({ page }) => {
  await page.goto("/tracks/data-scientist");
  await page.getByRole("button", { name: "Experimentation", exact: true }).click();
  await expect(page.getByRole("link", { name: /A\/B Testing Fundamentals/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /^Linear Regression/ })).toHaveCount(0);
  await page.getByRole("tab", { name: "List" }).click();
  await expect(page.getByRole("table")).toContainText("A/B Testing Fundamentals");
});

test("table of contents jumps to a section", async ({ page, isMobile }) => {
  await page.goto("/data-scientist/level-1/ml.linear-regression");
  const nav = page.getByRole("navigation", { name: "On this page" }).filter({ visible: true });
  if (isMobile) await nav.getByRole("button", { name: "On this page" }).click();
  await nav.getByRole("link", { name: "Formulas" }).click();
  await expect(page).toHaveURL(/#formulas$/);
  await expect(page.getByRole("heading", { name: "Formulas" })).toBeInViewport();
});

test("no page scrolls sideways", async ({ page, request }) => {
  test.slow();
  // every published lesson and case, plus the hub pages
  const sitemap = await (await request.get("/sitemap.xml")).text();
  const paths = [...sitemap.matchAll(/<loc>([^<]+)/g)].map((m) => new URL(m[1]!).pathname);
  // on phones, also check the narrowest width still in use
  const device = page.viewportSize()!;
  const widths = device.width < 500 ? [device.width, 320] : [device.width];
  for (const width of widths) {
    await page.setViewportSize({ width, height: device.height });
    for (const path of [...paths, "/dashboard", "/design", "/search"]) {
      await page.goto(path, { waitUntil: "networkidle" });
      // compare with the set width: overflowing content widens window.innerWidth itself
      const scroll = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(scroll, `${path} at ${width}px`).toBeLessThanOrEqual(width + 1);
    }
  }
});

test.describe("reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("shows the static hero and static storyboards", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("canvas")).toHaveCount(0);
    await page.goto("/design");
    await page.getByText("Loading animation: Walking downhill on a loss surface").scrollIntoViewIfNeeded();
    const scene = page.locator('figure[data-animation-id="gradient-descent-landscape"]');
    await expect(scene).toBeVisible({ timeout: 15_000 });
    // no play button: the whole path is drawn at once
    await expect(scene.getByRole("button", { name: "Run" })).toHaveCount(0);
    await expect(scene.getByText(/Step through|full path/i).first()).toBeVisible();
  });
});

test.describe("concept animations", () => {
  const open = async (page: import("@playwright/test").Page, id: string, title: string) => {
    await page.goto("/design");
    await page.getByText(`Loading animation: ${title}`).scrollIntoViewIfNeeded();
    const scene = page.locator(`figure[data-animation-id="${id}"]`);
    await expect(scene).toBeVisible({ timeout: 15_000 });
    return scene;
  };

  test("join visualizer shows fan-out and unmatched rows", async ({ page }) => {
    const scene = await open(page, "join-row-matcher", "Which rows survive a join?");
    await expect(scene.getByText("3 rows", { exact: true })).toHaveCount(2);
    await scene.getByRole("button", { name: "full", exact: true }).click();
    await expect(scene.getByText("6 rows", { exact: true })).toBeVisible();
    await scene.getByRole("switch", { name: /duplicate/ }).check();
    await expect(scene.getByText("8 rows", { exact: true })).toBeVisible();
  });

  test("shuffle combine moves fewer records", async ({ page }) => {
    const scene = await open(page, "shuffle-partition-diagram", "What a shuffle moves");
    await expect(scene.getByText("Records shuffled60")).toBeVisible();
    await scene.getByRole("switch", { name: "Map-side combine" }).check();
    await expect(scene.getByText("Records shuffled60")).toHaveCount(0);
  });

  test("planned modules preview their animation", async ({ page }) => {
    await page.goto("/data-engineer/level-2/spark.shuffles-partitions");
    await expect(page.getByRole("heading", { name: "Preview the animation" })).toBeVisible();
  });
});
