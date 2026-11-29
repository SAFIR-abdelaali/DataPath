// Visual QA: screenshots the key pages at three sizes in both themes, builds one contact sheet
// per page, and reports console errors and horizontal overflow.
// Usage: start the app (npm run build && npm run start -- -p 3300), then
//   node scripts/screenshots.mjs <out-dir> [base-url]
import { chromium } from "@playwright/test";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const out = resolve(process.argv[2] ?? "test-results/screenshots");
const base = process.argv[3] ?? "http://localhost:3300";
mkdirSync(out, { recursive: true });

const PAGES = [
  ["landing", "/"],
  ["track", "/tracks/data-scientist"],
  ["module", "/data-scientist/level-1/ml.linear-regression"],
  ["mcq", "/practice/mcq"],
  ["case", "/practice/cases/case.ds.churn-model-choice"],
  ["dashboard", "/dashboard"],
  ["design", "/design"],
];
const SIZES = [
  ["mobile", 375, 812],
  ["tablet", 768, 1024],
  ["desktop", 1440, 900],
];
const THEMES = ["dark", "light"];

// A learner part-way through, so the dashboard and skill tree show real states.
function seed() {
  const day = (back) => {
    const d = new Date(Date.now() - back * 86_400_000);
    const p = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  };
  const at = new Date().toISOString();
  const entry = (moduleId, status) => [
    moduleId,
    { moduleId, status, progressPct: status === "completed" ? 100 : 10, updatedAt: at },
  ];
  localStorage.setItem(
    "datapath:v1:module-progress",
    JSON.stringify(
      Object.fromEntries([
        entry("ds.ml.linear-regression", "completed"),
        entry("ds.ml.logistic-regression", "completed"),
        entry("ds.ml.knn", "in_progress"),
      ]),
    ),
  );
  localStorage.setItem(
    "datapath:v1:activity",
    JSON.stringify(
      Object.fromEntries(
        [0, 1, 2, 5, 6, 9, 13, 20, 21, 22, 40, 61].map((b, i) => [
          day(b),
          Array.from({ length: (i % 4) + 1 }, (_, k) => `m${k}`),
        ]),
      ),
    ),
  );
}

const browser = await chromium.launch();
const report = [];
for (const [name, path] of PAGES) {
  const shots = [];
  for (const theme of THEMES) {
    for (const [size, width, height] of SIZES) {
      const context = await browser.newContext({
        viewport: { width, height },
        colorScheme: theme,
        deviceScaleFactor: 1,
        isMobile: size === "mobile",
        hasTouch: size === "mobile",
      });
      await context.addInitScript(seed);
      const page = await context.newPage();
      const errors = [];
      page.on("console", (m) => m.type() === "error" && errors.push(m.text().slice(0, 200)));
      page.on("pageerror", (e) => errors.push(e.message.slice(0, 200)));
      await page.goto(base + path, { waitUntil: "networkidle" });
      await page.waitForTimeout(1400);
      const overflow = await page.evaluate((deviceWidth) => {
        // compare with the device width: on phones, overflow widens window.innerWidth itself
        const doc = document.documentElement;
        if (doc.scrollWidth <= deviceWidth + 1) return null;
        const worst = [...document.querySelectorAll("body *")]
          .map((el) => ({ el, right: el.getBoundingClientRect().right }))
          .filter((x) => x.right > deviceWidth + 1)
          .slice(0, 4)
          .map(
            (x) =>
              `${x.el.tagName.toLowerCase()}.${String(x.el.className).slice(0, 60)} right=${Math.round(x.right)}`,
          );
        return { width: doc.scrollWidth, worst };
      }, width);
      const file = join(out, `${name}-${theme}-${size}.png`);
      await page.screenshot({ path: file });
      shots.push({ file, label: `${size} ${width}px · ${theme}` });
      if (theme === "dark" && size !== "tablet") {
        await page.screenshot({ path: join(out, `${name}-full-${size}.png`), fullPage: true });
      }
      if (errors.length || overflow)
        report.push({ page: name, theme, size, errors: [...new Set(errors)], overflow });
      await context.close();
    }
  }
  const sheet = await browser.newPage({ viewport: { width: 1500, height: 900 } });
  const img = (s) => `data:image/png;base64,${readFileSync(s.file).toString("base64")}`;
  await sheet.setContent(
    `<body style="margin:0;padding:12px;background:#777;font:14px sans-serif">${THEMES.map(
      (_, t) =>
        `<div style="display:flex;gap:12px;align-items:flex-start;margin-bottom:12px">${shots
          .slice(t * 3, t * 3 + 3)
          .map(
            (s, i) =>
              `<figure style="margin:0;width:${[270, 430, 750][i]}px"><figcaption style="color:#fff">${s.label}</figcaption><img src="${img(s)}" style="width:100%"></figure>`,
          )
          .join("")}</div>`,
    ).join("")}</body>`,
  );
  await sheet.screenshot({ path: join(out, `sheet-${name}.png`), fullPage: true });
  await sheet.close();
}
await browser.close();
writeFileSync(join(out, "report.json"), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 1));
console.log(`done: ${out}`);
