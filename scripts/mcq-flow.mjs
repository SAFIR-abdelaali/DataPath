// Walks the practice engine in learn and timed mode at desktop and phone sizes, in both themes,
// and saves a screenshot of every step plus one contact sheet per size and theme.
// Usage: start the app (npm run build && npm run start -- -p 3300), then
//   node scripts/mcq-flow.mjs [out-dir] [base-url]
import { chromium } from "@playwright/test";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const out = resolve(process.argv[2] ?? "screenshots/mcq");
const base = process.argv[3] ?? "http://localhost:3300";
mkdirSync(out, { recursive: true });

const SIZES = {
  desktop: { viewport: { width: 1280, height: 860 } },
  phone: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
};
const MODULE = "ds.ml.gradient-boosting";

const browser = await chromium.launch();
const problems = [];

async function flow(size, theme) {
  const context = await browser.newContext({ ...SIZES[size], colorScheme: theme });
  const page = await context.newPage();
  page.on("console", (m) => m.type() === "error" && problems.push(`${size} ${theme}: ${m.text()}`));
  page.on("pageerror", (e) => problems.push(`${size} ${theme}: ${e.message}`));
  const shots = [];
  const shot = async (name, label) => {
    await page.waitForTimeout(900);
    const file = join(out, `${size}-${theme}-${name}.png`);
    await page.screenshot({ path: file });
    shots.push({ file, label });
    const width = await page.evaluate(() => document.documentElement.scrollWidth);
    if (width > SIZES[size].viewport.width + 1) problems.push(`${size} ${theme} ${name}: ${width}px wide`);
  };

  const bank = await (await page.request.get(`${base}/practice/data/${MODULE}`)).json();
  const button = (name) => page.getByRole("button", { name });
  async function answer(correct) {
    const id = (await page.locator('[id^="stem-"]').getAttribute("id")).slice("stem-".length);
    const q = bank.find((x) => x.id === id);
    if (q.type === "ordering") return;
    const wanted = correct ? q.options.filter((o) => o.isCorrect) : [q.options.find((o) => !o.isCorrect)];
    for (const o of wanted) await page.locator(`input[name="answer"][value="${o.id}"]`).check();
  }

  // learn mode: the module quiz
  await page.goto(`${base}/practice/mcq?mode=module&module=${MODULE}`, { waitUntil: "networkidle" });
  await shot("01-setup", "1. Setup");
  await button("Start session").click();
  await answer(true);
  await shot("02-question", "2. Question");
  await button("Submit answer").click();
  await shot("03-correct", "3. Correct");
  await button("Next question").click();
  await answer(false);
  await button("Submit answer").click();
  await shot("04-wrong", "4. Wrong, every option explained");
  await button("Flag this question").click();
  await shot("05-flag", "5. Flag");
  await page.keyboard.press("Escape");
  for (let i = 2; i < bank.length; i++) {
    await button("Next question").click();
    const ordering = await button(/^Move up:/).count();
    if (ordering) await shot("06-ordering", "6. Ordering question");
    await answer(i !== 4);
    await button("Submit answer").click();
    if (ordering) await shot("07-ordering-result", "7. Ordering correction");
  }
  await button("See results").click();
  await shot("08-results", "8. Results");
  await page.getByRole("heading", { name: "Review every question" }).scrollIntoViewIfNeeded();
  await page.mouse.wheel(0, 300);
  await shot("09-review", "9. Review");

  // timed mode
  await page.goto(`${base}/practice/mcq?mode=timed&module=${MODULE}`, { waitUntil: "networkidle" });
  await page.getByText("5", { exact: true }).click();
  await shot("10-timed-setup", "10. Timed setup");
  await button("Start session").click();
  await shot("11-timed", "11. Timed question");
  for (let i = 0; i < 4; i++) {
    await answer(i !== 1);
    // an ordering question can be submitted as presented
    await button("Submit and continue").click();
  }
  await button("Skip").click();
  await shot("12-timed-results", "12. Timed results");

  await page.goto(`${base}/dashboard`, { waitUntil: "networkidle" });
  await page.getByRole("heading", { name: "Weak topics" }).scrollIntoViewIfNeeded();
  await shot("13-weak-topics", "13. Dashboard: weak topics");

  await context.close();
  return shots;
}

for (const size of Object.keys(SIZES)) {
  for (const theme of ["dark", "light"]) {
    const shots = await flow(size, theme);
    const sheet = await browser.newPage({ viewport: { width: 1600, height: 900 } });
    const columns = size === "phone" ? 5 : 3;
    await sheet.setContent(
      `<body style="margin:0;padding:12px;background:#6b6b6b;font:15px sans-serif;display:grid;grid-template-columns:repeat(${columns},1fr);gap:12px;align-items:start">${shots
        .map(
          (s) =>
            `<figure style="margin:0"><figcaption style="color:#fff;padding-bottom:4px">${s.label}</figcaption><img style="width:100%;display:block" src="data:image/png;base64,${readFileSync(s.file).toString("base64")}"></figure>`,
        )
        .join("")}</body>`,
    );
    await sheet.screenshot({ path: join(out, `sheet-${size}-${theme}.png`), fullPage: true });
    await sheet.close();
  }
}

// the shared-result card
const card = await browser.newPage();
const response = await card.request.get(
  `${base}/practice/share/card?score=88&correct=7&total=8&points=190&mode=module&track=data-scientist`,
);
writeFileSync(join(out, "share-card.png"), await response.body());
await browser.close();
console.log(problems.length ? problems.join("\n") : "no console errors or sideways scrolling");
console.log(`done: ${out}`);
