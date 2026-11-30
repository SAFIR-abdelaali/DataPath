// The case-study engine and the question bank, end to end in guest mode.
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const CASE = "/practice/cases/case.ds.checkout-experiment";

async function noSeriousViolations(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .exclude(".katex")
    .analyze();
  expect(
    violations
      .filter((v) => v.impact === "serious" || v.impact === "critical")
      .map((v) => `${v.id}: ${v.nodes[0]?.target.join(" ")} ${v.nodes[0]?.failureSummary}`),
  ).toEqual([]);
}

/** On narrow screens the scenario and the workspace take turns. */
async function showWork(page: Page, isMobile: boolean) {
  if (isMobile) await page.getByRole("button", { name: "Your work" }).click();
}

const step = (page: Page, n: number) =>
  page.getByRole("listitem").filter({ has: page.getByRole("heading", { name: new RegExp(`^Step ${n} `) }) });

test("a whole case: locked steps, hints, grading, self-assessment, submission and debrief", async ({
  page,
  isMobile,
}) => {
  await page.goto(CASE);
  await showWork(page, isMobile);
  await expect(step(page, 2)).toContainText("Locked");
  await expect(page.getByText("chi-square", { exact: false })).toHaveCount(0);
  await noSeriousViolations(page);

  // 1: numeric, with one hint
  const one = step(page, 1);
  await one.getByRole("button", { name: /Reveal hint 1 of 2/ }).click();
  await expect(one.getByRole("list", { name: "Revealed hints" })).toContainText("p(1 - p)");
  const input = one.getByLabel(/Your answer/);
  await input.fill("lots");
  await expect(one.getByText("Enter a number")).toBeVisible();
  await expect(one.getByRole("button", { name: "Submit answer" })).toBeDisabled();
  await input.fill("38,400");
  await one.getByRole("button", { name: "Submit answer" }).click();
  await expect(one.getByText("Correct", { exact: true })).toBeVisible();
  await expect(one.getByText("1.8/2 pts")).toBeVisible(); // 10% of the step for the hint

  // 2: a choice, answered wrongly
  const two = step(page, 2);
  await two.getByRole("radio", { name: /Run the test for two more weeks/ }).check();
  await two.getByRole("button", { name: "Submit answer" }).click();
  await expect(two.getByText("Not correct", { exact: true })).toBeVisible();
  await expect(two.getByText("Incorrect, and you picked it")).toBeVisible();

  // 3: written; the draft survives a reload
  const three = step(page, 3);
  await three.getByLabel("Your answer").fill("Safari loses treatment visitors before they are logged.");
  await page.reload();
  await showWork(page, isMobile);
  await expect(step(page, 3).getByLabel("Your answer")).toHaveValue(/Safari loses/);
  await step(page, 3).getByRole("button", { name: "Submit and compare" }).click();
  await expect(step(page, 3).getByText("Model answer")).toBeVisible();
  await expect(step(page, 4)).toContainText("Locked");
  await noSeriousViolations(page);
  await step(page, 3)
    .getByRole("checkbox", { name: /Locates the mismatch/ })
    .check();
  await step(page, 3).getByRole("button", { name: "Save self-assessment" }).click();

  // 4: numeric
  await step(page, 4)
    .getByLabel(/Your answer/)
    .fill("0.68");
  await step(page, 4).getByRole("button", { name: "Submit answer" }).click();

  // 5: design
  await step(page, 5).getByLabel("Your answer").fill("Ship gradually and keep a holdback.");
  await step(page, 5).getByRole("button", { name: "Submit and compare" }).click();
  await step(page, 5).getByRole("button", { name: "Save self-assessment" }).click();

  await page.getByRole("button", { name: "Submit case" }).click();
  await expect(page.getByRole("heading", { name: /^Debrief: / })).toBeFocused();
  // 1.8 + 0 + 2 + 3 + 0
  await expect(page.getByRole("heading", { name: /^Debrief: 6\.8 of / })).toBeVisible();
  for (const title of ["Model answer", "Common mistakes", "Interviewer follow-ups"])
    await expect(page.getByRole("heading", { name: title })).toBeVisible();
  await noSeriousViolations(page);

  await page.goto("/practice/cases");
  await expect(page.getByRole("listitem").filter({ hasText: "Reading a Checkout" })).toContainText(
    "Submitted",
  );

  await page.goto(CASE);
  await showWork(page, isMobile);
  await page.getByRole("button", { name: "Start over" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Start over" }).click();
  await expect(step(page, 2)).toContainText("Locked");
});

test("a chart exhibit reads out by keyboard and as a table", async ({ page }) => {
  await page.goto("/practice/cases/case.ds.dau-drop");
  const chart = page.getByRole("group", { name: /Line chart: Exhibit 1/ });
  await chart.focus();
  await page.keyboard.press("ArrowLeft");
  await expect(page.getByRole("status").filter({ hasText: "Sun 14: Android 346" })).toBeAttached();
  await page.getByRole("button", { name: "Show as table" }).click();
  await expect(page.getByRole("row", { name: /Wed 10 400 308 191/ })).toBeVisible();
  await noSeriousViolations(page);
});

test("the question bank filters, keeps its filters in the URL and shows corrections", async ({ page }) => {
  await page.goto("/practice/mcq/bank");
  const count = page.getByRole("status").filter({ hasText: "questions" });
  await expect(count).toContainText(/(\d+) of \1 questions/);
  await expect(page.locator("main ol > li")).toHaveCount(20);
  await page.getByRole("button", { name: "Show 20 more" }).click();
  await expect(page.locator("main ol > li")).toHaveCount(40);

  await page.getByLabel(/^Module/).selectOption("ds.ml.svm");
  await expect(count).toHaveText(/^11 of /);
  await page.getByLabel(/^Type/).selectOption("multi");
  await expect(page).toHaveURL(/module=ds\.ml\.svm&type=multi/);
  await expect(count).toHaveText(/^2 of /);

  await page.reload();
  await expect(page.getByLabel(/^Type/)).toHaveValue("multi");
  const first = page.locator("main ol > li").first();
  await first.locator("summary").click();
  await first.getByRole("button", { name: "Show answer and explanations" }).click();
  await expect(first.getByText("Correct", { exact: true }).first()).toBeVisible();
  await noSeriousViolations(page);

  await page.getByLabel(/^Seen/).selectOption("seen");
  await expect(page.getByText("No question matches")).toBeVisible();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(count).toContainText(/(\d+) of \1 questions/);
});

test("no AI feedback endpoint or button exists", async ({ page, request }) => {
  expect((await request.post("/api/case-feedback", { data: {} })).status()).toBe(404);
  await page.goto(CASE);
  await expect(page.getByRole("button", { name: /AI feedback/ })).toHaveCount(0);
});
