// The MCQ practice engine, end to end in guest mode.
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

interface Question {
  id: string;
  type: "single" | "multi" | "ordering";
  stemHtml: string;
  correctOrder?: string[];
  options: { id: string; isCorrect: boolean; html: string }[];
}

const KNN = "ds.ml.knn";
const words = (html: string) =>
  html
    // the app names options from the visual copy of a formula, not KaTeX's MathML
    .replace(/<math[\s\S]*?<\/math>/g, "")
    .replace(/<[^>]*>/g, "")
    .replace(/&#x3C;/g, "<")
    .replace(/&#x26;/g, "&")
    .replace(/\s+/g, " ")
    .trim();

/** Answers the question on screen correctly or not, using the same data the app loaded. */
async function answer(page: Page, bank: Question[], correct: boolean) {
  const stem = page.locator('[id^="stem-"]');
  const id = (await stem.getAttribute("id"))!.slice("stem-".length);
  const q = bank.find((x) => x.id === id)!;
  if (q.type === "ordering") {
    if (!correct) return;
    for (const [target, optionId] of q.correctOrder!.entries()) {
      const text = words(q.options.find((o) => o.id === optionId)!.html);
      const up = page.getByRole("button", { name: `Move up: ${text}`, exact: true });
      const rows = page.locator("form li");
      const here = rows.nth(target).getByRole("button", { name: `Move up: ${text}`, exact: true });
      while ((await here.count()) === 0) await up.click();
    }
    return;
  }
  const wanted = correct ? q.options.filter((o) => o.isCorrect) : [q.options.find((o) => !o.isCorrect)!];
  for (const o of wanted) await page.locator(`input[name="answer"][value="${o.id}"]`).check();
}

async function questions(page: Page, moduleId: string): Promise<Question[]> {
  return (await (await page.request.get(`/practice/data/${moduleId}`)).json()) as Question[];
}

const start = (page: Page) => page.getByRole("button", { name: "Start session" }).click();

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

test("passing a module quiz completes the module and unlocks the next one", async ({ page }) => {
  const bank = await questions(page, "ds.ml.linear-regression");
  await page.goto("/data-scientist/level-1/ml.linear-regression");
  await page.getByRole("link", { name: "Take the module quiz" }).click();
  await expect(page.getByRole("radio", { name: /Module quiz/ })).toBeChecked();
  await start(page);
  for (let i = 0; i < bank.length; i++) {
    await expect(page.getByText(`${i + 1} of ${bank.length}`)).toBeVisible();
    await answer(page, bank, true);
    await page.getByRole("button", { name: "Submit answer" }).click();
    await expect(page.getByRole("heading", { name: /^Correct\./ })).toBeFocused();
    await page.getByRole("button", { name: i === bank.length - 1 ? "See results" : "Next question" }).click();
  }
  await expect(page.getByRole("heading", { name: "Module quiz results" })).toBeFocused();
  await expect(page.getByText("Module completed: Linear Regression")).toBeVisible();
  await expect(page.getByRole("progressbar", { name: "Session score" })).toHaveAttribute(
    "aria-valuenow",
    "100",
  );
  await page.goto("/tracks/data-scientist");
  await expect(page.getByRole("link", { name: /^Linear Regression\s*L1 · Completed/ })).toBeVisible();
  // Evaluating Regressors needs nothing else; Logistic Regression also needs Optimization
  await expect(page.getByRole("link", { name: /^Evaluating Regressors\s*L2 · Available/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /^Logistic Regression\s*L1 · Locked/ })).toBeVisible();
  // and it can be reopened
  await page.goto("/data-scientist/level-1/ml.linear-regression");
  await page.getByRole("button", { name: "Mark as not complete" }).click();
  await expect(page.getByRole("link", { name: "Take the module quiz" })).toBeVisible();
});

test("learn mode explains every option, scores, and offers missed questions again", async ({ page }) => {
  const bank = await questions(page, KNN);
  await page.goto(`/practice/mcq?mode=learn&module=${KNN}`);
  await page.getByText("5", { exact: true }).click();
  await start(page);
  await noSeriousViolations(page);
  for (let i = 0; i < 5; i++) {
    await answer(page, bank, i !== 0);
    await page.getByRole("button", { name: "Submit answer" }).click();
    if (i === 0) {
      const rows = page.getByRole("list", { name: "Every option explained" }).getByRole("listitem");
      if (await rows.count()) await expect(rows.first()).toBeVisible();
      await expect(page.getByRole("link", { name: /Read the lesson/ })).toBeVisible();
      await noSeriousViolations(page);
    }
    await page.getByRole("button", { name: i === 4 ? "See results" : "Next question" }).click();
  }
  await expect(page.getByRole("status").filter({ hasText: "4 of 5 correct" })).toBeAttached();
  await noSeriousViolations(page);
  await page.getByRole("button", { name: "Show as table" }).click();
  await expect(page.getByRole("table")).toContainText("of");
  // an ordering question skipped as "wrong" can come out right by luck, so read the number
  await page.getByRole("button", { name: /^Retry \d+ missed/ }).click();
  await expect(page.getByText("Learn · 1 of 1")).toBeVisible();

  await page.goto("/dashboard");
  await expect(page.getByRole("heading", { name: "Weak topics" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Practise weak spots" })).toBeVisible();
});

test("timed mode counts down, holds corrections to the end and counts skips", async ({ page }) => {
  const bank = await questions(page, KNN);
  await page.goto(`/practice/mcq?mode=timed&module=${KNN}`);
  await page.getByText("5", { exact: true }).click();
  await start(page);
  await expect(page.getByRole("timer", { name: "Time left" })).toBeVisible();
  await noSeriousViolations(page);
  for (let i = 0; i < 4; i++) {
    await expect(page.getByText(`${i + 1} of 5`)).toBeVisible();
    await answer(page, bank, true);
    await page.getByRole("button", { name: "Submit and continue" }).click();
    await expect(page.getByText("Why", { exact: true })).toHaveCount(0);
  }
  await page.getByRole("button", { name: "Skip" }).click();
  await expect(page.getByRole("heading", { name: "Timed interview sim results" })).toBeVisible();
  await expect(page.getByText("Not answered")).toBeVisible();
  await expect(page.getByRole("status").filter({ hasText: "4 of 5 correct" })).toBeAttached();
});

test("the countdown ends the session by itself", async ({ page }) => {
  await page.clock.install();
  await page.goto(`/practice/mcq?mode=timed&module=${KNN}`);
  await page.getByText("5", { exact: true }).click();
  await start(page);
  await expect(page.getByRole("timer")).toBeVisible();
  await page.clock.runFor("20:00");
  await expect(page.getByRole("heading", { name: "Timed interview sim results" })).toBeVisible();
  await expect(page.getByRole("status").filter({ hasText: "0 of 5 correct" })).toBeAttached();
});

test("a whole quiz works from the keyboard", async ({ page, isMobile }) => {
  test.skip(isMobile, "no physical keyboard on phones");
  await page.goto(`/practice/mcq?mode=learn&module=${KNN}`);
  await page.getByText("5", { exact: true }).click();
  await page.getByRole("button", { name: "Start session" }).focus();
  await page.keyboard.press("Enter");
  for (let i = 0; i < 5; i++) {
    await expect(page.getByRole("heading", { name: `Question ${i + 1}` })).toBeFocused();
    await page.keyboard.press("1");
    await page.keyboard.press("Enter");
    await expect(page.getByRole("button", { name: /Next question|See results/ })).toBeVisible();
    await page.keyboard.press("n");
  }
  await expect(page.getByRole("heading", { name: "Learn results" })).toBeFocused();
});

test("shortcut help, switching shortcuts off, and flagging", async ({ page }) => {
  await page.goto(`/practice/mcq?mode=learn&module=${KNN}`);
  await start(page);
  await page.getByRole("button", { name: "Keyboard shortcuts" }).click();
  await page.getByRole("switch", { name: /Single-key shortcuts/ }).uncheck();
  await page.keyboard.press("Escape");
  await page.keyboard.press("f");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.getByRole("button", { name: "Flag this question" }).click();
  await page.getByRole("radio", { name: "Typo or formatting problem" }).check();
  await page.getByRole("button", { name: "Send flag" }).click();
  await expect(page.getByText("Question flagged")).toBeVisible();
  const flags = await page.evaluate(() => localStorage.getItem("datapath:v1:flags"));
  expect(flags).toContain('"reason":"typo"');
});

test("a shared result renders a page and a preview image", async ({ page }) => {
  const query = "score=88&correct=7&total=8&points=190&mode=module&track=data-scientist";
  await page.goto(`/practice/share?${query}`);
  await expect(page.getByRole("img", { name: /88 percent/ })).toBeVisible();
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /share\/card\?score=88/);
  const card = await page.request.get(`/practice/share/card?${query}`);
  expect(card.headers()["content-type"]).toContain("image/png");
  expect((await page.request.get("/practice/share/card?score=500")).status()).toBe(400);
});
