// Opens every module page that owns a built animation, drives each scene control to its extremes,
// reports errors, broken values, sideways overflow and accessibility violations, and saves one
// screenshot per scene plus contact sheets.
// Usage: start the app (npm run build && npm run start -- -p 3200), then
//   node scripts/scene-check.mjs [out-dir] [base-url] [module-id-prefix] [authoring-batch]
import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const out = resolve(process.argv[2] ?? "screenshots/scenes");
const base = process.argv[3] ?? "http://localhost:3200";
const prefix = process.argv[4] ?? "";
const batch = Number(process.argv[5] ?? 0);
mkdirSync(out, { recursive: true });

const curriculum = JSON.parse(readFileSync("content/curriculum.json", "utf8"));
const modules = curriculum.modules.filter(
  (m) =>
    m.id.startsWith(prefix) &&
    (!batch || m.batch === batch) &&
    existsSync(`content/modules/${m.id}/module.json`),
);
const url = (m) => {
  const [, ...rest] = m.id.split(".");
  return `${base}/${m.track}/level-${m.level}/${rest.join(".")}`;
};

const SIZES = {
  desktop: { viewport: { width: 1280, height: 900 } },
  phone: { viewport: { width: 360, height: 780 }, isMobile: true, hasTouch: true },
};
const browser = await chromium.launch();
const problems = [];
const shots = { desktop: [], phone: [] };

for (const [size, options] of Object.entries(SIZES)) {
  for (const theme of size === "desktop" ? ["dark", "light"] : ["dark"]) {
    const context = await browser.newContext({ ...options, colorScheme: theme });
    const page = await context.newPage();
    let where = "";
    page.on("console", (m) => m.type() === "error" && problems.push(`${where}: console ${m.text()}`));
    page.on("pageerror", (e) => problems.push(`${where}: ${e.message}`));
    for (const m of modules) {
      where = `${size} ${theme} ${m.id}`;
      const res = await page.goto(url(m), { waitUntil: "networkidle" });
      if (!res?.ok()) {
        problems.push(`${where}: HTTP ${res?.status()}`);
        continue;
      }
      for (const id of m.animations) {
        where = `${size} ${theme} ${id}`;
        const scene = page.locator(`figure[data-animation-id="${id}"]`).first();
        // scroll the skeletons into view until this scene has mounted
        for (const skeleton of await page.locator(".scene-wrap").all()) {
          if (await scene.count()) break;
          await skeleton.scrollIntoViewIfNeeded();
          await page.waitForTimeout(250);
        }
        try {
          await scene.waitFor({ timeout: 15000 });
        } catch {
          problems.push(`${where}: scene did not mount`);
          continue;
        }
        await scene.scrollIntoViewIfNeeded();
        await page.waitForTimeout(500);
        const file = join(out, `${size}-${theme}-${id}.png`);
        await scene.screenshot({ path: file });
        if (theme === "dark") shots[size].push({ file, label: id });

        const check = async (action) => {
          const text = await scene.innerText();
          const svg = await scene.evaluate((el) =>
            [...el.querySelectorAll("svg *")].some((n) =>
              [...n.attributes].some((a) => /NaN|Infinity|undefined/.test(a.value)),
            ),
          );
          if (/NaN|Infinity|undefined/.test(text) || svg)
            problems.push(`${where}: broken value after ${action}`);
          const wide = await page.evaluate(() => document.documentElement.scrollWidth);
          if (wide > options.viewport.width + 1)
            problems.push(`${where}: page ${wide}px wide after ${action}`);
        };
        await check("load");
        if (theme !== "dark") continue;

        const range = scene.locator('input[type="range"]');
        const pressables = scene.locator("fieldset button");
        const groups = await pressables.count();
        for (let b = 0; b < Math.max(groups, 1); b++) {
          if (groups) {
            if (
              !(await pressables
                .nth(b)
                .isVisible()
                .catch(() => false))
            )
              continue;
            await pressables.nth(b).click();
          }
          for (let i = 0; i < (await range.count()); i++) {
            for (const key of ["Home", "End"]) {
              await range.nth(i).press(key);
              await check(`button ${b}, slider ${i} ${key}`);
            }
          }
          for (const box of await scene.locator('input[type="checkbox"]').all()) {
            await box.click();
            await check(`button ${b}, toggle`);
          }
        }
        // action buttons: everything that is not a segmented choice, Steps or Reset
        const actions = scene.locator(
          "button:not(fieldset button):not([aria-expanded]):not([aria-keyshortcuts])",
        );
        for (let i = 0; i < (await actions.count()); i++) {
          for (let n = 0; n < 6; n++) await actions.nth(i).click();
          await check(`action ${i}`);
        }
        const reset = scene.getByRole("button", { name: "Reset" });
        if (await reset.count()) {
          await reset.click();
          await check("reset");
        }
      }
      where = `${size} ${theme} ${m.id}`;
      const axe = await new AxeBuilder({ page }).analyze();
      for (const v of axe.violations.filter((v) => ["serious", "critical"].includes(v.impact ?? "")))
        problems.push(
          `${where}: axe ${v.id} on ${v.nodes
            .slice(0, 3)
            .map((n) => n.target.join(" "))
            .join(" | ")}`,
        );
    }
    await context.close();
  }
}

// contact sheets: several screenshots on one image
const sheet = await browser.newPage({ viewport: { width: 1400, height: 900 } });
for (const [size, list] of Object.entries(shots)) {
  const per = size === "desktop" ? 4 : 5;
  for (let s = 0; s * per < list.length; s++) {
    const cells = list
      .slice(s * per, (s + 1) * per)
      .map(
        (x) =>
          `<figure style="margin:0"><figcaption style="color:#fff;font:14px sans-serif">${x.label}</figcaption><img style="width:100%" src="data:image/png;base64,${readFileSync(x.file).toString("base64")}"></figure>`,
      );
    await sheet.setContent(
      `<body style="margin:0;background:#444;display:grid;grid-template-columns:repeat(${size === "desktop" ? 2 : 5},1fr);gap:8px;align-items:start">${cells.join("")}</body>`,
    );
    await sheet.screenshot({ path: join(out, `sheet-${size}-${s + 1}.png`), fullPage: true });
  }
}
await browser.close();
writeFileSync(join(out, "problems.txt"), problems.join("\n"));
console.log(`${modules.length} modules, ${shots.desktop.length} scenes checked, ${problems.length} problems`);
console.log([...new Set(problems)].slice(0, 60).join("\n"));
