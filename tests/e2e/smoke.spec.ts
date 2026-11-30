import { expect, test } from "@playwright/test";

test("home lists the three tracks", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("interview-ready");
  for (const t of ["Shared Foundations", "Data Scientist", "Data Engineer"])
    await expect(page.getByRole("heading", { name: t, level: 2 })).toBeVisible();
});

test("track roadmap links to authored modules", async ({ page }) => {
  await page.goto("/tracks/data-scientist");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Data Scientist");
  await page.getByRole("link", { name: /^Boosting: AdaBoost/ }).click();
  await expect(page).toHaveURL(/\/data-scientist\/level-2\/ml\.gradient-boosting$/);
});

test("module page renders lesson, math, comparisons and animation specs", async ({ page }) => {
  await page.goto("/data-scientist/level-1/ml.linear-regression");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Linear Regression");
  await expect(page.locator(".katex").first()).toBeVisible();
  await expect(page.getByRole("region", { name: "Model comparison" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Key definitions" })).toBeVisible();
});

test("interactive scene loads lazily and responds to controls", async ({ page }) => {
  await page.goto("/data-scientist/level-1/ml.linear-regression");
  await page.getByText("Loading animation: Find the line by shrinking the squares").scrollIntoViewIfNeeded();
  const scene = page.locator('figure[data-animation-id="least-squares-residuals"]');
  await expect(scene).toBeVisible({ timeout: 15_000 });
  await expect(scene.getByRole("group", { name: /Scatter plot/ })).toBeVisible();
  await expect(scene.getByText("At the minimum.", { exact: true })).toHaveCount(0);
  await scene.getByRole("button", { name: "Snap to least squares" }).click();
  await expect(scene.getByText("At the minimum.", { exact: true })).toBeVisible();
});

test("naive Bayes scene reproduces the lesson's worked posterior", async ({ page }) => {
  await page.goto("/data-scientist/level-2/ml.naive-bayes");
  await page.getByText("Loading animation: Evidence adds up, one clue at a time").scrollIntoViewIfNeeded();
  const scene = page.locator('figure[data-animation-id="naive-bayes-evidence"]');
  await expect(scene).toBeVisible({ timeout: 15_000 });
  await expect(scene.getByText("0.623", { exact: true })).toBeVisible();
  await scene.getByRole("switch", { name: 'Duplicate the "free" column' }).check();
  await expect(scene.getByText("same evidence was counted twice", { exact: false })).toBeVisible();
});

test("the last module of the roadmap has a lesson", async ({ page }) => {
  await page.goto("/data-engineer/level-4/gov.de-strategy");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Data Engineering Strategy");
  await expect(page.getByRole("heading", { name: "Coming soon" })).toHaveCount(0);
});

test("question bank reveals explanations", async ({ page }) => {
  await page.goto("/practice/mcq/bank");
  await page.getByLabel("Module").selectOption("ds.ml.knn");
  await expect(page).toHaveURL(/module=ds\.ml\.knn/);
  const q = page.locator('[id="ds.ml.knn.q01"]');
  await q.locator("summary").click();
  await q.getByRole("button", { name: "Show answer and explanations" }).click();
  await expect(q.getByText("Correct", { exact: true })).toBeVisible();
});

test("case study page renders exhibits and steps", async ({ page }) => {
  await page.goto("/practice/cases/case.ds.churn-model-choice");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Churn Model");
  await expect(page.getByRole("table").first()).toBeVisible();
});

test("search finds a model", async ({ page }) => {
  await page.goto("/search");
  await expect(page.getByText("Type to search")).toBeVisible();
  await page.getByLabel("Search modules, definitions and models").fill("xgboost");
  await expect(page.getByRole("link", { name: "XGBoost", exact: true })).toBeVisible();
});

test("dashboard records a visited module (guest mode)", async ({ page }) => {
  await page.goto("/data-scientist/level-1/ml.knn");
  // Wait until the client has hydrated and written progress locally.
  await page.waitForFunction(() =>
    localStorage.getItem("datapath:v1:module-progress")?.includes("ds.ml.knn"),
  );
  await page.goto("/dashboard");
  await expect(page.getByRole("link", { name: "k-Nearest Neighbors" })).toBeVisible();
});

test("unknown routes return 404", async ({ page }) => {
  const res = await page.goto("/data-scientist/level-9/nope");
  expect(res?.status()).toBe(404);
});
